import { z } from "zod";
import { GOODS_CATEGORIES } from "./contributionValidation.ts";

export const listCampaignsSchema = z.object({
  body: z.object({}).optional(),
  params: z.object({}).optional(),
  query: z.object({
    category_id: z.coerce.number().int().positive().optional(),
    status: z.enum(["pending_approval", "needs_revision", "active", "completed", "rejected", "inactive"]).optional(),
    search: z.string().trim().max(150).optional(),
  }),
});

export const campaignIdParamSchema = z.object({
  body: z.object({}).optional(),
  params: z.object({ id: z.coerce.number().int().positive() }),
  query: z.object({}).optional(),
});

export const createCampaignSchema = z.object({
  body: z.object({
    category_id: z.coerce.number().int().positive(),
    title: z.string().trim().min(5).max(150),
    cover_image: z.string().trim().url().max(512).nullable().optional(),
    beneficiary_name: z.string().trim().min(2).max(120),
    location: z.string().trim().min(2).max(200),
    description: z.string().trim().min(10).max(5000),
    target_amount: z.coerce.number().int().nonnegative(),
    leader_contact: z.string().trim().min(6).max(30),
    group_link: z.string().trim().url().max(255).nullable().optional(),
    needs_mentoring: z.boolean().optional().default(false),
    allowed_goods_categories: z.array(z.enum(GOODS_CATEGORIES)).min(1).nullable().optional(),
  }),
  params: z.object({}).optional(),
  query: z.object({}).optional(),
});

export const updateCampaignSchema = z.object({
  body: z.object({
    cover_image: z.string().trim().url().max(512).nullable().optional(),
    description: z.string().trim().min(10).max(5000).optional(),
    leader_contact: z.string().trim().min(6).max(30).optional(),
    group_link: z.string().trim().url().max(255).nullable().optional(),
  }),
  params: z.object({ id: z.coerce.number().int().positive() }),
  query: z.object({}).optional(),
});
