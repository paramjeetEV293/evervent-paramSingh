import type { RequestHandler } from "express";
import { departmentService } from "../services/department.service.js";
import type { DepartmentServiceContract } from "../types/department.types.js";
import type {
  CreateDepartmentDto,
  DepartmentParamsDto,
  UpdateDepartmentDto
} from "../validators/department.schemas.js";

export class DepartmentController {
  public constructor(private readonly service: DepartmentServiceContract) {}

  public create: RequestHandler<Record<string, string>, unknown, CreateDepartmentDto> = async (
    request,
    response,
    next
  ) => {
    try {
      const department = await this.service.create(request.body);

      response.status(201).json({
        success: true,
        data: department
      });
    } catch (error) {
      next(error);
    }
  };

  public findMany: RequestHandler = async (_request, response, next) => {
    try {
      const departments = await this.service.findMany();

      response.status(200).json({
        success: true,
        data: departments
      });
    } catch (error) {
      next(error);
    }
  };

  public findById: RequestHandler<DepartmentParamsDto> = async (request, response, next) => {
    try {
      const department = await this.service.findById(request.params.id);

      response.status(200).json({
        success: true,
        data: department
      });
    } catch (error) {
      next(error);
    }
  };

  public update: RequestHandler<DepartmentParamsDto, unknown, UpdateDepartmentDto> = async (
    request,
    response,
    next
  ) => {
    try {
      const department = await this.service.update(request.params.id, request.body);

      response.status(200).json({
        success: true,
        data: department
      });
    } catch (error) {
      next(error);
    }
  };
}

export const departmentController = new DepartmentController(departmentService);