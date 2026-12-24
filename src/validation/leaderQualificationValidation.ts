import { z } from "zod";

export const createQualificationSchema = z.object({
  body: z.object({
    responsibility_answers: z.string().trim().min(10).max(4000),
    motivation_reason: z.string().trim().min(10).max(4000),
  }),
  params: z.object({}).optional(),
  query: z.object({}).optional(),
});

export const listQualificationsSchema = z.object({
  body: z.object({}).optional(),
  params: z.object({}).optional(),
  query: z.object({
    status: z.enum(["pending", "interview", "approved", "rejected"]).optional(),
  }),
});

export const reviewQualificationSchema = z.object({
  body: z.object({
    status: z.enum(["pending", "interview", "approved", "rejected"]),
    verification_note: z.string().trim().max(2000).nullable().optional(),
    interview_date: z.string().datetime({ offset: true }).nullable().optional(),
  }),
  params: z.object({
    id: z.coerce.number().int().positive(),
  }),
  query: z.object({}).optional(),
});
