import { z } from "zod";

export const GOODS_CATEGORIES = [
  "makanan_minuman",
  "pakaian",
  "buku_alat_tulis",
  "kesehatan",
  "perlengkapan_rumah",
  "lainnya",
] as const;

export const listContributionsSchema = z.object({
  body: z.object({}).optional(),
  params: z.object({ id: z.coerce.number().int().positive() }),
  query: z.object({}).optional(),
});

export const createContributionSchema = z.object({
  body: z.object({
    type: z.enum(["money", "goods", "skill", "labor"]),
    amount: z.coerce.number().int().positive(),
    goods_category: z.enum(GOODS_CATEGORIES).optional(),
    description: z.string().trim().max(1000).nullable().optional(),
    donor_name: z.string().trim().min(2).max(120).optional(),
    donor_email: z.string().trim().email().max(120).optional(),
    donor_phone: z.string().trim().max(20).nullable().optional(),
    is_anonymous: z.boolean().optional().default(false),
  }).refine((body) => body.type !== "money" || body.amount >= 1000, {
    message: "Nominal donasi minimal Rp 1.000",
    path: ["amount"],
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

export const syncContributionSchema = z.object({
  body: z.object({}).optional(),
  params: z.object({ contribId: z.coerce.number().int().positive() }),
  query: z.object({}).optional(),
});
