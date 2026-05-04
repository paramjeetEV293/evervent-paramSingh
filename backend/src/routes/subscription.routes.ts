import { Router } from "express";
import { subscriptionController } from "../controllers/subscription.controller.js";
import { validateRequest } from "../middlewares/validate.middleware.js";
import {
  createSubscriptionSchema,
  listSubscriptionsQuerySchema,
  subscriptionIdParamsSchema,
  updateSubscriptionSchema
} from "../validators/subscription.schemas.js";

export const createSubscriptionRouter = (controller = subscriptionController) => {
  const router = Router();

  router.post("/", validateRequest({ body: createSubscriptionSchema }), controller.create);
  router.get("/", validateRequest({ query: listSubscriptionsQuerySchema }), controller.findMany);
  router.get("/:id", validateRequest({ params: subscriptionIdParamsSchema }), controller.findById);
  router.put(
    "/:id",
    validateRequest({ params: subscriptionIdParamsSchema, body: updateSubscriptionSchema }),
    controller.update
  );
  router.delete("/:id", validateRequest({ params: subscriptionIdParamsSchema }), controller.delete);

  return router;
};

export const subscriptionRouter = createSubscriptionRouter();