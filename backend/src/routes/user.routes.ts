import { Router } from "express";
import { userController } from "../controllers/user.controller.js";
import { requireAuth } from "../middlewares/auth.middleware.js";

export const userRouter = Router();

userRouter.get("/", requireAuth, userController.findMany);
userRouter.post("/", requireAuth, userController.create);
userRouter.patch("/:id", requireAuth, userController.update);