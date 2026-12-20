import { Router } from "express";
import { requireAuth } from "../middlewares/authMiddleware.ts";
import {
  requireApprovedMemberOrOwner,
  requireCampaignOwner,
  requireProofDeletePermission,
} from "../middlewares/roleMiddleware.ts";
import { validate } from "../middlewares/validate.ts";
import { uploadProofImage } from "../config/cloudinary.ts";
import { createProofSchema, listProofsSchema, verifyProofSchema } from "../validation/proofValidation.ts";
import * as proofController from "../controllers/proofControllers.ts";

export const campaignProofsRouter = Router();

campaignProofsRouter.get("/:id/proofs", validate(listProofsSchema), proofController.list);
campaignProofsRouter.post(
  "/:id/proofs",
  requireAuth,
  requireApprovedMemberOrOwner,
  uploadProofImage.single("image"),
  validate(createProofSchema),
  proofController.create
);
campaignProofsRouter.patch("/:id/proofs/:proofId/verify", requireAuth, requireCampaignOwner, validate(verifyProofSchema), proofController.verify);
campaignProofsRouter.delete("/:id/proofs/:proofId", requireAuth, requireProofDeletePermission, proofController.remove);
