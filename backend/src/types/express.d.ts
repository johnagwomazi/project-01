import "express";

declare module "express-serve-static-core" {
  interface Request {
    queryPolluted?: Record<string, unknown>;
  }
}
