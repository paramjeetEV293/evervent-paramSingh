import { Router } from "express";
import { authController } from "../controllers/auth.controller.js";
import { validateRequest } from "../middlewares/validate.middleware.js";
import { loginSchema } from "../validators/auth.schemas.js";

export const authRouter = Router();

authRouter.post("/login", validateRequest({ body: loginSchema }), authController.login);