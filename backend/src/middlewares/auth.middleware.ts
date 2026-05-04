import jwt from "jsonwebtoken";
import type { RequestHandler } from "express";
import { env } from "../config/env.js";
import { AppError } from "../types/errors.js";
import type { AuthTokenPayload } from "../types/auth.types.js";

export const requireAuth: RequestHandler = (request, response, next) => {
  try {
    const authorization = request.header("authorization");
    const token = authorization?.startsWith("Bearer ") ? authorization.slice(7) : null;

    if (!token) {
      throw new AppError("Missing bearer token", 401);
    }

    const payload = jwt.verify(token, env.JWT_SECRET) as AuthTokenPayload;

    response.locals.authUser = payload;
    next();
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      next(new AppError("Invalid or expired token", 401));
      return;
    }

    next(error);
  }
};