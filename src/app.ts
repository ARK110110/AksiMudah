import express, { type Request, type Response } from "express";
import cors from "cors";
import dotenv from "dotenv";
import { errorHandler, notFoundHandler } from "./middlewares/errorHandler.ts";
import { authRouter, userRouter } from "./routes/authRoutes.ts";
import { leaderQualificationsRouter } from "./routes/leaderQualificationRoutes.ts";
import { categoriesRouter } from "./routes/categoryRoutes.ts";
import { campaignsRouter } from "./routes/campaignRoutes.ts";
import {
  campaignMembersRouter,
  myMembershipsRouter,
} from "./routes/memberRoutes.ts";
import {
  campaignContributionsRouter,
  paymentsRouter,
} from "./routes/contributionRoutes.ts";
import { campaignProofsRouter } from "./routes/proofRoutes.ts";
import { reviewsRouter } from "./routes/reviewRoutes.ts";

dotenv.config();

const app = express();

app.use(
  cors({
    origin: process.env.CORS_ORIGIN || "http://localhost:3000",
    credentials: true,
  })
);
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));

app.get("/health", (_req: Request, res: Response) => {
  res.json({ success: true, message: "AksiMudah API running" });
});

app.use("/api/auth", authRouter);
app.use("/api/users", userRouter);
app.use("/api/leader-qualifications", leaderQualificationsRouter);
app.use("/api/categories", categoriesRouter);
app.use("/api/campaigns", campaignsRouter);
app.use("/api/campaigns", campaignMembersRouter);
app.use("/api/campaigns", campaignContributionsRouter);
app.use("/api/campaigns", campaignProofsRouter);
app.use("/api/campaigns", reviewsRouter);
app.use("/api/my-memberships", myMembershipsRouter);
app.use("/api/payments", paymentsRouter);

app.use(notFoundHandler);
app.use(errorHandler);

const port = Number(process.env.PORT || 4000);
app.listen(port, () => {
  console.log(`AksiMudah backend listening on http://localhost:${port}`);
});

export default app;