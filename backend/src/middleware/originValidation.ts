import type { Request, Response, NextFunction } from "express";
import { env } from "../config/env.js";
import { AppError } from "../utils/AppError.js";

const trustedOrigin = new URL(env.frontendUrl).origin;

export const validateOrigin = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  const requestOrigin = req.get("origin");

  if (!requestOrigin) {
    return next(new AppError("Origin header is required", 403));
  }

  try {
    const origin = new URL(requestOrigin).origin;

    if (origin !== trustedOrigin) {
      return next(new AppError("Untrusted request origin", 403));
    }

    next();
  } catch {
    next(new AppError("Invalid request origin", 403));
  }
};
