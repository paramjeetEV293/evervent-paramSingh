import type { RequestHandler } from "express";
import { userService } from "../services/user.service.js";
import { createUserSchema, updateUserSchema } from "../validators/user.schemas.js";
import type { UserServiceContract } from "../types/user.types.js";

export class UserController {
  public constructor(private readonly service: UserServiceContract) {}

  public findMany: RequestHandler = async (_request, response, next) => {
    try {
      const users = await this.service.findMany();

      response.status(200).json({
        success: true,
        data: users
      });
    } catch (error) {
      next(error);
    }
  };

  public create: RequestHandler = async (request, response, next) => {
    try {
      const parsed = createUserSchema.safeParse(request.body);

      if (!parsed.success) {
        response.status(400).json({ success: false, message: "Validation failed", details: parsed.error.flatten() });
        return;
      }

      const user = await this.service.create(parsed.data);

      response.status(201).json({ success: true, data: user });
    } catch (error) {
      next(error);
    }
  };

  public update: RequestHandler<{ id: string }> = async (request, response, next) => {
    try {
      const { id } = request.params;
      const parsed = updateUserSchema.safeParse(request.body);

      if (!parsed.success) {
        response.status(400).json({ success: false, message: "Validation failed", details: parsed.error.flatten() });
        return;
      }

      const user = await this.service.update(id, parsed.data);

      response.status(200).json({ success: true, data: user });
    } catch (error) {
      next(error);
    }
  };
}

export const userController = new UserController(userService);