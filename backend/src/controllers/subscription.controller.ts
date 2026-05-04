import type { RequestHandler } from "express";
import { subscriptionService } from "../services/subscription.service.js";
import type { SubscriptionServiceContract } from "../types/subscription.types.js";
import type {
  CreateSubscriptionDto,
  ListSubscriptionsQuery,
  SubscriptionIdParams,
  UpdateSubscriptionDto
} from "../validators/subscription.schemas.js";

export class SubscriptionController {
  public constructor(private readonly service: SubscriptionServiceContract) {}

  public create: RequestHandler<Record<string, string>, unknown, CreateSubscriptionDto> = async (
    request,
    response,
    next
  ) => {
    try {
      const subscription = await this.service.create(request.body);

      response.status(201).json({
        success: true,
        data: subscription
      });
    } catch (error) {
      next(error);
    }
  };

  public findMany: RequestHandler<Record<string, string>, unknown, unknown, ListSubscriptionsQuery> = async (
    request,
    response,
    next
  ) => {
    try {
      const subscriptions = await this.service.findMany(request.query);

      response.status(200).json({
        success: true,
        data: subscriptions
      });
    } catch (error) {
      next(error);
    }
  };

  public findById: RequestHandler<SubscriptionIdParams> = async (request, response, next) => {
    try {
      const subscription = await this.service.findById(request.params.id);

      response.status(200).json({
        success: true,
        data: subscription
      });
    } catch (error) {
      next(error);
    }
  };

  public update: RequestHandler<SubscriptionIdParams, unknown, UpdateSubscriptionDto> = async (
    request,
    response,
    next
  ) => {
    try {
      const subscription = await this.service.update(request.params.id, request.body);

      response.status(200).json({
        success: true,
        data: subscription
      });
    } catch (error) {
      next(error);
    }
  };

  public delete: RequestHandler<SubscriptionIdParams> = async (request, response, next) => {
    try {
      await this.service.delete(request.params.id);

      response.status(200).json({
        success: true,
        message: "Subscription deleted successfully"
      });
    } catch (error) {
      next(error);
    }
  };
}

export const subscriptionController = new SubscriptionController(subscriptionService);