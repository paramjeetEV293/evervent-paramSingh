import { Router } from "express";
import { authRouter } from "./auth.routes.js";
import { dashboardRouter } from "./dashboard.routes.js";
import { departmentRouter } from "./department.routes.js";
import { subscriptionRouter } from "./subscription.routes.js";
import { userRouter } from "./user.routes.js";

export const apiRouter = Router();

apiRouter.get("/health", (_request, response) => {
  response.status(200).json({
    success: true,
    status: "ok",
    service: "enterprise-subscription-management-api"
  });
});

apiRouter.use("/auth", authRouter);
apiRouter.use("/dashboard", dashboardRouter);
apiRouter.use("/departments", departmentRouter);
apiRouter.use("/subscriptions", subscriptionRouter);
apiRouter.use("/users", userRouter);