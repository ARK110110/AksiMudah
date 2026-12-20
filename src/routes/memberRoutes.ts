import { Router } from "express";
import { requireAuth } from "../middlewares/authMiddleware.ts";
import { requireCampaignOwner, requireOwnerOrAdmin } from "../middlewares/roleMiddleware.ts";
import { validate } from "../middlewares/validate.ts";
import { listMembersSchema, requestJoinSchema, updateMemberStatusSchema } from "../validation/memberValidation.ts";
import * as memberController from "../controllers/memberControllers.ts";

export const campaignMembersRouter = Router();
export const myMembershipsRouter = Router();

campaignMembersRouter.post("/:id/members", requireAuth, validate(requestJoinSchema), memberController.requestJoin);
campaignMembersRouter.get("/:id/members", requireAuth, requireOwnerOrAdmin, validate(listMembersSchema), memberController.list);
campaignMembersRouter.patch("/:id/members/:memberId", requireAuth, requireCampaignOwner, validate(updateMemberStatusSchema), memberController.updateStatus);

myMembershipsRouter.get("/", requireAuth, memberController.myMemberships);
