import { z } from "zod";

export const listContributionsSchema = z.object({
  body: z.object({}).optional(),
  params: z.object({ id: z.coerce.number().int().positive() }),
  query: z.object({}).optional(),
});

export const createContributionSchema = z
  .object({
    body: z.object({
      type: z.enum(["money", "goods", "skill", "labor"]),
      amount: z.coerce.number().int().positive(),
      description: z.string().trim().max(1000).nullable().optional(),
      donor_name: z.string().trim().min(2).max(120).optional(),
      donor_email: z.string().trim().email().max(120).optional(),
      donor_phone: z.string().trim().max(20).nullable().optional(),
      is_anonymous: z.boolean().optional().default(false),
    }),
    params: z.object({ id: z.coerce.number().int().positive() }),
    query: z.object({}).optional(),
  })
  .superRefine((val, ctx) => {
    if (val.body.type === "money" && !val.body.donor_email) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["body", "donor_email"],
        message: "donor_email disarankan untuk donasi guest",
        fatal: false,
      });
    }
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
