import { z } from "zod";

export const listReviewsSchema = z.object({
  body: z.object({}).optional(),
  params: z.object({ id: z.coerce.number().int().positive() }),
  query: z.object({}).optional(),
});

export const createReviewSchema = z.object({
  body: z.object({
    status: z.enum(["pending", "needs_revision", "approved", "rejected"]),
    note: z.string().trim().max(2000).nullable().optional(),
  }),
  params: z.object({ id: z.coerce.number().int().positive() }),
  query: z.object({}).optional(),
});
