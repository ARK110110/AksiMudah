import { z } from "zod";

export const requestJoinSchema = z.object({
  body: z.object({
    donation_plan: z.string().trim().min(5).max(1000),
  }),
  params: z.object({ id: z.coerce.number().int().positive() }),
  query: z.object({}).optional(),
});

export const listMembersSchema = z.object({
  body: z.object({}).optional(),
  params: z.object({ id: z.coerce.number().int().positive() }),
  query: z.object({}).optional(),
});

export const updateMemberStatusSchema = z.object({
  body: z.object({
    status: z.enum(["approved", "rejected"]),
  }),
  params: z.object({
    id: z.coerce.number().int().positive(),
    memberId: z.coerce.number().int().positive(),
  }),
  query: z.object({}).optional(),
});
