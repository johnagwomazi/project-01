import type { Request, Response, NextFunction } from "express";
import { createHash, timingSafeEqual } from "node:crypto";

import RefreshSession from "../models/RefreshSesssion.js";
import { AppError } from "../utils/AppError.js";
import { hashRefreshToken } from "../utils/token.js";

export const verifyCsrfToken = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const refreshToken = req.cookies?.refreshToken;
    const csrfToken = req.get("X-CSRF-Token");

    if (!refreshToken || typeof refreshToken !== "string") {
      throw new AppError("Refresh token required", 401);
    }

    if (!csrfToken) {
      throw new AppError("CSRF token required", 403);
    }

    const tokenHash = hashRefreshToken(refreshToken);

    const session = await RefreshSession.findOne({
      tokenHash,
      revokedAt: null,
      expiresAt: { $gt: new Date() },
    });

    if (!session) {
      throw new AppError("Invalid or expired refresh session", 401);
    }

    const submittedHash = createHash("sha256").update(csrfToken).digest();

    const storedHash = Buffer.from(session.csrfTokenHash, "hex");

    if (
      submittedHash.length !== storedHash.length ||
      !timingSafeEqual(submittedHash, storedHash)
    ) {
      throw new AppError("Invalid CSRF token", 403);
    }

    next();
  } catch (error) {
    next(error);
  }
};
