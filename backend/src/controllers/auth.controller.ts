import type { Request, Response, NextFunction, CookieOptions } from "express";
import { randomUUID } from "node:crypto";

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

    const expiresAt = new Date(
      Date.now() + env.refreshTokenExpiresInDays * 24 * 60 * 60 * 1000,
    );

    await RefreshSession.create({
      userId: user._id,
      familyId,
      tokenHash,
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

    // Step 1: Hash the incoming refresh token.
    const tokenHash = hashRefreshToken(refreshToken);
    const now = new Date();

    // Step 2: Find and atomically revoke the active session.
    const session = await RefreshSession.findOneAndUpdate(
      {
        tokenHash,
        revokedAt: null,
        expiresAt: { $gt: now },
      },
      {
        $set: { revokedAt: now },
      },
      { new: true },
    );

    // Step 3: Detect reuse if no active session was found.
    if (!session) {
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

    // Step 4: Generate a replacement refresh token.
    const newRefreshToken = generateRefreshToken();
    const newTokenHash = hashRefreshToken(newRefreshToken);

    const expiresAt = new Date(
      Date.now() + env.refreshTokenExpiresInDays * 24 * 60 * 60 * 1000,
    );

    // Step 5: Preserve the original token family.
    await RefreshSession.create({
      userId: session.userId,
      familyId: session.familyId,
      tokenHash: newTokenHash,
      expiresAt,
    });

    const accessToken = generateAccessToken(session.userId.toString());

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
