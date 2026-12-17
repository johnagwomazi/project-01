import jwt, { type SignOptions } from "jsonwebtoken";
import { createHash, randomBytes } from "node:crypto";
import { env } from "../config/env.js";

interface AccessTokenPayload {
  userId: string;
}

export const generateAccessToken = (userId: string): string => {
  const payload: AccessTokenPayload = { userId };

  return jwt.sign(payload, env.jwtAccessSecret, {
    expiresIn: env.jwtAccessExpiresIn as SignOptions["expiresIn"],
  });
};

export const verifyAccessToken = (token: string): AccessTokenPayload => {
  const decoded = jwt.verify(token, env.jwtAccessSecret);

  if (typeof decoded === "string" || typeof decoded.userId !== "string") {
    throw new Error("Invalid access token payload");
  }

  return {
    userId: decoded.userId,
  };
};

export const generateRefreshToken = (): string => {
  return randomBytes(32).toString("hex");
};

export const hashRefreshToken = (token: string): string => {
  return createHash("sha256").update(token).digest("hex");
};
