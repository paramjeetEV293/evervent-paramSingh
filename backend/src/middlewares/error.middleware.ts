import { Prisma } from "@prisma/client";
import type { ErrorRequestHandler } from "express";
import { env } from "../config/env.js";
import { isAppError } from "../types/errors.js";

export const errorMiddleware: ErrorRequestHandler = (error, _request, response, _next) => {
  const statusCode = getStatusCode(error);
  const message = getErrorMessage(error);

  response.status(statusCode).json({
    success: false,
    message,
    details: isAppError(error) ? error.details : undefined,
    stack: env.NODE_ENV === "development" && error instanceof Error ? error.stack : undefined
  });
};

const getStatusCode = (error: unknown) => {
  if (isAppError(error)) {
    return error.statusCode;
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") {
      return 409;
    }

    if (error.code === "P2003") {
      return 400;
    }

    if (error.code === "P2025") {
      return 404;
    }
  }

  return 500;
};

const getErrorMessage = (error: unknown) => {
  if (isAppError(error)) {
    return error.message;
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") {
      return "A record with the same unique fields already exists";
    }

    if (error.code === "P2003") {
      return "Referenced record does not exist";
    }

    if (error.code === "P2025") {
      return "Record not found";
    }
  }

  return "Internal server error";
};