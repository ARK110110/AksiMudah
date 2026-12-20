import { Router } from "express";
import { requireAuth } from "../middlewares/authMiddleware.ts";
import { requireOwnerOrAdmin, requireRole } from "../middlewares/roleMiddleware.ts";
import { validate } from "../middlewares/validate.ts";
import { createReviewSchema, listReviewsSchema } from "../validation/reviewValidation.ts";
import * as reviewController from "../controllers/reviewControllers.ts";

export const reviewsRouter = Router();

reviewsRouter.get("/:id/reviews", requireAuth, requireOwnerOrAdmin, validate(listReviewsSchema), reviewController.list);
reviewsRouter.post("/:id/reviews", requireAuth, requireRole("admin"), validate(createReviewSchema), reviewController.create);
