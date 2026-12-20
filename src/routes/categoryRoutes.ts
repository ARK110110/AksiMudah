import { Router } from "express";
import { requireAuth } from "../middlewares/authMiddleware.ts";
import { requireRole } from "../middlewares/roleMiddleware.ts";
import { validate } from "../middlewares/validate.ts";
import { createCategorySchema, deleteCategorySchema } from "../validation/categoryValidation.ts";
import * as categoryController from "../controllers/categoryControllers.ts";

export const categoriesRouter = Router();

categoriesRouter.get("/", categoryController.list);
categoriesRouter.post("/", requireAuth, requireRole("admin"), validate(createCategorySchema), categoryController.create);
categoriesRouter.delete("/:id", requireAuth, requireRole("admin"), validate(deleteCategorySchema), categoryController.remove);
