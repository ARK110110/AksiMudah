import { z } from "zod";

export const registerSchema = z.object({
  body: z.object({
    full_name: z.string().trim().min(2).max(120),
    email: z.string().trim().email().max(120),
    phone: z.string().trim().max(20).optional().nullable(),
    password: z.string().min(8).max(100),
    birth_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Format birth_date harus YYYY-MM-DD"),
  }),
  params: z.object({}).optional(),
  query: z.object({}).optional(),
});

export const loginSchema = z.object({
  body: z.object({
    email: z.string().trim().email(),
    password: z.string().min(1),
  }),
  params: z.object({}).optional(),
  query: z.object({}).optional(),
});

export const updateMeSchema = z.object({
  body: z
    .object({
      full_name: z.string().trim().min(2).max(120).optional(),
      phone: z.string().trim().max(20).nullable().optional(),
      avatar_url: z.string().trim().url().max(500).nullable().optional(),
      birth_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Format birth_date harus YYYY-MM-DD").optional(),
      role: z.never().optional(),
    })
    .strict()
    .refine(
      (data) =>
        data.full_name !== undefined ||
        data.phone !== undefined ||
        data.avatar_url !== undefined ||
        data.birth_date !== undefined,
      {
        message: "Minimal kirim full_name, phone, avatar_url, atau birth_date untuk diperbarui",
      }
    ),
  params: z.object({}).optional(),
  query: z.object({}).optional(),
});

export const changePasswordSchema = z.object({
  body: z
    .object({
      current_password: z.string().min(1),
      new_password: z.string().min(8).max(100),
    })
    .strict(),
  params: z.object({}).optional(),
  query: z.object({}).optional(),
});
