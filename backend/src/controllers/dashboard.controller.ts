import type { RequestHandler } from "express";
import { dashboardService } from "../services/dashboard.service.js";
import type { DashboardServiceContract } from "../types/dashboard.types.js";

export class DashboardController {
  public constructor(private readonly service: DashboardServiceContract) {}

  public getSummary: RequestHandler = async (_request, response, next) => {
    try {
      const summary = await this.service.getSummary();

      response.status(200).json({
        success: true,
        data: summary
      });
    } catch (error) {
      next(error);
    }
  };
}

export const dashboardController = new DashboardController(dashboardService);