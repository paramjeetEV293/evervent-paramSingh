import { Router } from "express";
import { dashboardController } from "../controllers/dashboard.controller.js";
import { requireAuth } from "../middlewares/auth.middleware.js";

export const dashboardRouter = Router();

dashboardRouter.get("/summary", requireAuth, dashboardController.getSummary);