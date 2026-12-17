import "dotenv/config";

const port = Number(process.env.PORT ?? 5000);

const nodeEnv = process.env.NODE_ENV ?? "development";

const frontendUrl = process.env.FRONTEND_URL ?? "http://localhost:3000";

const mongoUri = process.env.MONGO_URI;

const jwtAccessSecret = process.env.JWT_ACCESS_SECRET;

const jwtAccessExpiresIn = process.env.JWT_ACCESS_EXPIRES_IN ?? "15m";

const refreshTokenExpiresInDays = Number(
  process.env.REFRESH_TOKEN_EXPIRES_IN_DAYS ?? 7,
);

if (!mongoUri) {
  throw new Error("MONGO_URI is required");
}

if (!jwtAccessSecret || jwtAccessSecret.length < 32) {
  throw new Error("JWT_ACCESS_SECRET must be at least 32 characters");
}

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("invalid PORT configuration");
}

if (!["development", "production", "test"].includes(nodeEnv)) {
  throw new Error("invalid NODE_ENV configuration");
}

if (
  !Number.isInteger(refreshTokenExpiresInDays) ||
  refreshTokenExpiresInDays < 1
) {
  throw new Error("invalid REFRESH_TOKEN_EXPIRES_IN_DAYS configuration");
}

export const env = {
  port,
  nodeEnv,
  frontendUrl,
  mongoUri,
  jwtAccessSecret,
  jwtAccessExpiresIn,
  refreshTokenExpiresInDays,
};
