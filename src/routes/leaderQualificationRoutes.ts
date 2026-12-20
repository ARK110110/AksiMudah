import { Router } from "express";
import { requireAuth } from "../middlewares/authMiddleware.ts";
import { requireRole } from "../middlewares/roleMiddleware.ts";
import { validate } from "../middlewares/validate.ts";
import {
  createQualificationSchema,
  listQualificationsSchema,
  reviewQualificationSchema,
} from "../validation/leaderQualificationValidation.ts";
import * as qualController from "../controllers/leaderQualificationControllers.ts";

export const leaderQualificationsRouter = Router();

leaderQualificationsRouter.post("/", requireAuth, requireRole("user"), validate(createQualificationSchema), qualController.create);
leaderQualificationsRouter.get("/me", requireAuth, qualController.me);
leaderQualificationsRouter.get("/", requireAuth, requireRole("admin"), validate(listQualificationsSchema), qualController.list);
leaderQualificationsRouter.patch("/:id/review", requireAuth, requireRole("admin"), validate(reviewQualificationSchema), qualController.review);
