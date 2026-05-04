import type { RequestHandler } from "express";
import type { ZodTypeAny } from "zod";
import { AppError } from "../types/errors.js";

interface ValidationSchemas {
  body?: ZodTypeAny;
  params?: ZodTypeAny;
  query?: ZodTypeAny;
}

export const validateRequest = (schemas: ValidationSchemas): RequestHandler => {
  return (request, _response, next) => {
    try {
      if (schemas.body) {
        const parsedBody = schemas.body.safeParse(request.body);

        if (!parsedBody.success) {
          throw new AppError("Invalid request body", 400, { issues: parsedBody.error.flatten() });
        }

        request.body = parsedBody.data;
      }

      if (schemas.params) {
        const parsedParams = schemas.params.safeParse(request.params);

        if (!parsedParams.success) {
          throw new AppError("Invalid request params", 400, { issues: parsedParams.error.flatten() });
        }

        request.params = parsedParams.data;
      }

      if (schemas.query) {
        const parsedQuery = schemas.query.safeParse(request.query);

        if (!parsedQuery.success) {
          throw new AppError("Invalid request query", 400, { issues: parsedQuery.error.flatten() });
        }

        request.query = parsedQuery.data;
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};