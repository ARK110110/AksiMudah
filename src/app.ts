import express, { type NextFunction, type Request, type Response } from "express";
import cors from "cors";
import dotenv from "dotenv";
import { AppError } from "./utils/fail.ts";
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

app.use((_req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    code: "NOT_FOUND",
    message: "Endpoint tidak ditemukan",
  });
});

app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      code: err.code,
      message: err.message,
      ...(err.details !== undefined ? { details: err.details } : {}),
    });
  }

  const multerErr = err as { code?: string; message?: string };
  if (multerErr?.code === "LIMIT_FILE_SIZE") {
    return res.status(400).json({
      success: false,
      code: "FILE_TOO_LARGE",
      message: "Ukuran file maksimal 5MB",
    });
  }

  console.error("[ERROR]", err);
  res.status(500).json({
    success: false,
    code: "INTERNAL_SERVER_ERROR",
    message: "Terjadi kesalahan pada server",
  });
});

const port = Number(process.env.PORT || 4000);
app.listen(port, () => {
  console.log(`AksiMudah backend listening on http://localhost:${port}`);
});

export default app;