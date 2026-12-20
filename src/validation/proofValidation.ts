import { z } from "zod";

export const listProofsSchema = z.object({
  body: z.object({}).optional(),
  params: z.object({ id: z.coerce.number().int().positive() }),
  query: z.object({}).optional(),
});

export const createProofSchema = z.object({
  body: z.object({
    caption: z.string().trim().max(1000).nullable().optional(),
  }),
  params: z.object({ id: z.coerce.number().int().positive() }),
  query: z.object({}).optional(),
});

export const verifyProofSchema = z.object({
  body: z.object({}).optional(),
  params: z.object({
    id: z.coerce.number().int().positive(),
    proofId: z.coerce.number().int().positive(),
  }),
  query: z.object({}).optional(),
});
