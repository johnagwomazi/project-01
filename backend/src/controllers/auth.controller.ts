import type { Request, Response, NextFunction } from "express";
import { User } from "../models/User.js";
import { AppError } from "../utils/AppError.js";
import type { RegisterInput, LoginInput, } from "../validations/auth.validation.js";
import { RefreshSession } from "../models/RefreshSesssion.js";
import { generateAccessToken, generateRefreshToken, hashRefreshToken, } from "../utils/token.js";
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

    const accessToken = generateAccessToken(user.id)

    const refreshToken = generateRefreshToken()

    const tokenHash = hashRefreshToken(refreshToken)

    const expiresAt = new Date( Date.now() + env.refreshTokenExpiresInDays * 24 * 60 * 60 * 1000 )

    await RefreshSession.create({
        userId: user._id,
        tokenHash,
        expiresAt,
    })

    res.cookie("refreshToken", refreshToken, {
        httpOnly: true,
        secure: env.nodeEnv === "production",
        sameSite: "lax",
        maxAge: env.refreshTokenExpiresInDays * 24 * 60 * 60 * 1000,
        path: "/api/auth",
    })

    res.status(200).json({
        success: true,
        message: "Login successful",
        data: {
            user: {
                id: user.id,
                name:user.name,
                email: user.email,
            },
            accessToken,
        }
    })
    
  } catch (error) {
    next(error);
  }
};
