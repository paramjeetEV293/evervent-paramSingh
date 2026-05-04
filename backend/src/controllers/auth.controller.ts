import type { RequestHandler } from "express";
import { authService } from "../services/auth.service.js";
import type { AuthServiceContract } from "../types/auth.types.js";
import type { LoginDto } from "../validators/auth.schemas.js";

export class AuthController {
  public constructor(private readonly service: AuthServiceContract) {}

  public login: RequestHandler<Record<string, string>, unknown, LoginDto> = async (request, response, next) => {
    try {
      const result = await this.service.login(request.body);

      response.status(200).json({
        success: true,
        data: result
      });
    } catch (error) {
      next(error);
    }
  };
}

export const authController = new AuthController(authService);