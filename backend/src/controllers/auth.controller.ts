import type { Request, Response, NextFunction, CookieOptions } from "express";
import { randomBytes, randomUUID, createHash } from "node:crypto";
import { User } from "../models/User.js";
import RefreshSession from "../models/RefreshSesssion.js";
import { AppError } from "../utils/AppError.js";

import type {
  RegisterInput,
  LoginInput,
} from "../validations/auth.validation.js";

import {
  generateAccessToken,
  generateRefreshToken,
  hashRefreshToken,
} from "../utils/token.js";

import { env } from "../config/env.js";

export const register = async (
  req: Request<{}, {}, RegisterInput>,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { name, email, password } = req.body;

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      throw new AppError("Email is already registered", 409);
    }

    const user = await User.create({
      name,
      email,
      password,
    });

    res.status(201).json({
      success: true,
      message: "Registration successful",
      data: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (
  req: Request<{}, {}, LoginInput>,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select("+password");

    if (!user) {
      throw new AppError("Invalid email or password", 401);
    }

    const isPasswordValid = await user.comparePassword(password);

    if (!isPasswordValid) {
      throw new AppError("Invalid email or password", 401);
    }

    const accessToken = generateAccessToken(user.id);

    const refreshToken = generateRefreshToken();
    const tokenHash = hashRefreshToken(refreshToken);
    const familyId = randomUUID();

    const csrfToken = randomBytes(32).toString("hex");
    const csrfTokenHash = createHash("sha256").update(csrfToken).digest("hex");

    const expiresAt = new Date(
      Date.now() + env.refreshTokenExpiresInDays * 24 * 60 * 60 * 1000,
    );

    await RefreshSession.create({
      userId: user._id,
      familyId,
      tokenHash,
      csrfTokenHash,
      expiresAt,
    });

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: env.nodeEnv === "production",
      sameSite: "lax",
      maxAge: env.refreshTokenExpiresInDays * 24 * 60 * 60 * 1000,
      path: "/api/auth",
    });

    res.status(200).json({
      success: true,
      message: "Login successful",
      data: {
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
        },
        accessToken,
        csrfToken,
      },
    });
  } catch (error) {
    next(error);
  }
};



export const refresh = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const refreshToken = req.cookies?.refreshToken;

    if (!refreshToken || typeof refreshToken !== "string") {
      throw new AppError("Refresh token required", 401);
    }

    const tokenHash = hashRefreshToken(refreshToken);
    const now = new Date();

    const dbSession = await RefreshSession.db.startSession();

    let sessionFound = false;
    let newRefreshToken = "";
    let newCsrfToken = "";
    let accessToken = "";

    try {
      await dbSession.withTransaction(async () => {
        const session = await RefreshSession.findOneAndUpdate(
          {
            tokenHash,
            revokedAt: null,
            expiresAt: { $gt: now },
          },
          {
            $set: { revokedAt: now },
          },
          {
            new: true,
            session: dbSession,
          },
        );

        if (!session) {
          return;
        }

        sessionFound = true;

        newRefreshToken = generateRefreshToken();

        const newTokenHash = hashRefreshToken(newRefreshToken);

        newCsrfToken = randomBytes(32).toString("hex");

        const csrfTokenHash = createHash("sha256")
          .update(newCsrfToken)
          .digest("hex");

        const expiresAt = new Date(
          Date.now() + env.refreshTokenExpiresInDays * 24 * 60 * 60 * 1000,
        );

        await RefreshSession.create(
          [
            {
              userId: session.userId,
              familyId: session.familyId,
              tokenHash: newTokenHash,
              csrfTokenHash,
              expiresAt,
            },
          ],
          {
            session: dbSession,
          },
        );

        accessToken = generateAccessToken(session.userId.toString());
      });
    } finally {
      await dbSession.endSession();
    }

    if (!sessionFound) {
      const previousSession = await RefreshSession.findOne({
        tokenHash,
      });

      if (previousSession?.revokedAt) {
        await RefreshSession.updateMany(
          {
            familyId: previousSession.familyId,
            revokedAt: null,
          },
          {
            $set: { revokedAt: new Date() },
          },
        );

        throw new AppError(
          "Refresh token reuse detected. Please log in again.",
          401,
        );
      }

      throw new AppError("Invalid or expired refresh token", 401);
    }

    const cookieOptions: CookieOptions = {
      httpOnly: true,
      secure: env.nodeEnv === "production",
      sameSite: "lax",
      maxAge: env.refreshTokenExpiresInDays * 24 * 60 * 60 * 1000,
      path: "/api/auth",
    };

    res.cookie("refreshToken", newRefreshToken, cookieOptions);

    res.status(200).json({
      success: true,
      message: "Token refreshed successfully",
      data: {
        accessToken,
        csrfToken: newCsrfToken,
      },
    });
  } catch (error) {
    next(error);
  }
};


export const logout = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const refreshToken = req.cookies?.refreshToken;

    if (refreshToken && typeof refreshToken === "string") {
      const tokenHash = hashRefreshToken(refreshToken);

      await RefreshSession.updateOne(
        {
          tokenHash,
          revokedAt: null,
        },
        {
          $set: { revokedAt: new Date() },
        },
      );
    }

    res.clearCookie("refreshToken", {
      httpOnly: true,
      secure: env.nodeEnv === "production",
      sameSite: "lax",
      path: "/api/auth",
    });

    res.status(200).json({
      success: true,
      message: "Logout successful",
    });
  } catch (error) {
    next(error);
  }
};

export const getCurrentUser = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const userId = res.locals.userId as string;

    const user = await User.findById(userId);

    if (!user) {
      throw new AppError("User not found", 404);
    }

    res.status(200).json({
      success: true,
      data: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    next(error);
  }
};
