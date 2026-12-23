import { Router } from "express";
import { optionalAuth, requireAuth } from "../middlewares/authMiddleware.ts";
import {
  requireCampaignOwner,
} from "../middlewares/roleMiddleware.ts";
import { validate } from "../middlewares/validate.ts";
import {
  createContributionSchema,
  listContributionsSchema,
  verifyContributionSchema,
} from "../validation/contributionValidation.ts";
import * as contribController from "../controllers/contributionControllers.ts";

export const campaignContributionsRouter = Router();
export const paymentsRouter = Router();

campaignContributionsRouter.get(
  "/:id/contributions",
  optionalAuth,
  validate(listContributionsSchema),
  contribController.list,
);
campaignContributionsRouter.post(
  "/:id/contributions",
  requireAuth,
  validate(createContributionSchema),
  contribController.create,
);
campaignContributionsRouter.patch(
  "/:id/contributions/:contribId/verify",
  requireAuth,
  requireCampaignOwner,
  validate(verifyContributionSchema),
  contribController.verify,
);

paymentsRouter.post(
  "/midtrans/notification",
  contribController.midtransNotification,
);
paymentsRouter.post(
  "/midtrans/contributions/:contribId/sync",
  requireAuth,
  contribController.syncPaymentStatus,
);

// Hapus ini juga
paymentsRouter.get("/midtrans/debug-key", contribController.debugMidtransKey);
