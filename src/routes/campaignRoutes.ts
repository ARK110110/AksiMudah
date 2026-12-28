import { Router } from "express";
import { optionalAuth, requireAuth } from "../middlewares/authMiddleware.ts";
import { requireCampaignOwner, requireOwnerOrAdmin, requireRole } from "../middlewares/roleMiddleware.ts";
import { validate } from "../middlewares/validate.ts";
import {
  campaignIdParamSchema,
  createCampaignSchema,
  listCampaignsSchema,
  updateCampaignSchema,
} from "../validation/campaignValidation.ts";
import * as campaignController from "../controllers/campaignControllers.ts";

export const campaignsRouter = Router();

campaignsRouter.get("/", optionalAuth, validate(listCampaignsSchema), campaignController.list);
campaignsRouter.get("/stats", campaignController.stats);
campaignsRouter.get("/:id", optionalAuth, validate(campaignIdParamSchema), campaignController.getById);
campaignsRouter.post("/", requireAuth, requireRole("team_leader"), validate(createCampaignSchema), campaignController.create);
campaignsRouter.patch("/:id", requireAuth, requireCampaignOwner, validate(updateCampaignSchema), campaignController.update);
campaignsRouter.patch("/:id/complete", requireAuth, requireOwnerOrAdmin, validate(campaignIdParamSchema), campaignController.complete);
campaignsRouter.patch("/:id/resubmit", requireAuth, requireCampaignOwner, validate(campaignIdParamSchema), campaignController.resubmit);
campaignsRouter.patch("/:id/deactivate", requireAuth, requireRole("admin"), validate(campaignIdParamSchema), campaignController.deactivate);
