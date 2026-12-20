import { z } from "zod";

export const listContributionsSchema = z.object({
  body: z.object({}).optional(),
  params: z.object({ id: z.coerce.number().int().positive() }),
  query: z.object({}).optional(),
});

export const createContributionSchema = z.object({
  body: z.object({
    type: z.enum(["money", "goods", "skill", "labor"]),
    amount: z.coerce.number().int().positive(),
    description: z.string().trim().max(1000).nullable().optional(),
  }),
  params: z.object({ id: z.coerce.number().int().positive() }),
  query: z.object({}).optional(),
});

export const verifyContributionSchema = z.object({
  body: z.object({}).optional(),
  params: z.object({
    id: z.coerce.number().int().positive(),
    contribId: z.coerce.number().int().positive(),
  }),
  query: z.object({}).optional(),
});
