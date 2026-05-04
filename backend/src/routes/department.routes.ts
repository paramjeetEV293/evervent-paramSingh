import { Router } from "express";
import { departmentController } from "../controllers/department.controller.js";
import { requireAuth } from "../middlewares/auth.middleware.js";
import { validateRequest } from "../middlewares/validate.middleware.js";
import {
	createDepartmentSchema,
	departmentParamsSchema,
	updateDepartmentSchema
} from "../validators/department.schemas.js";

export const departmentRouter = Router();

departmentRouter.post("/", requireAuth, validateRequest({ body: createDepartmentSchema }), departmentController.create);
departmentRouter.get("/", requireAuth, departmentController.findMany);
departmentRouter.get("/:id", requireAuth, validateRequest({ params: departmentParamsSchema }), departmentController.findById);
departmentRouter.patch(
	"/:id",
	requireAuth,
	validateRequest({ params: departmentParamsSchema, body: updateDepartmentSchema }),
	departmentController.update
);