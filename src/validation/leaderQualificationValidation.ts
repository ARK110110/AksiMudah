import { z } from "zod";

export const submitQualificationSchema = z.object({
  body: z.object({
    responsibility_answers: z.string().min(10),
    motivation_reason: z.string().min(10),
    guarantor_name: z.string().trim().min(2).max(120).optional(),
    guarantor_phone: z.string().trim().min(6).max(30).optional(),
    guarantor_relation: z
      .enum(["orang_tua", "guru_pembimbing", "wali_kelas", "rekan_tim", "kontak_darurat"])
      .optional(),
  }),
});

export const reviewQualificationSchema = z.object({
  body: z.object({
    status: z.enum(["pending", "interview", "approved", "rejected"]),
    interview_date: z.string().datetime().nullable().optional(),
    verification_note: z.string().max(1000).nullable().optional(),
    guarantor_confirmed: z.boolean().optional(),
    guarantor_note: z.string().max(1000).nullable().optional(),
  }),
});

export const createQualificationSchema = z.object({
  body: z.object({
    responsibility_answers: z.string().trim().min(10).max(4000),
    motivation_reason: z.string().trim().min(10).max(4000),
    guarantor_name: z.string().trim().min(2).max(120).nullable().optional(),
    guarantor_phone: z.string().trim().min(6).max(30).nullable().optional(),
    guarantor_relation: z
      .enum(["orang_tua", "guru_pembimbing", "wali_kelas", "rekan_tim", "kontak_darurat"])
      .nullable()
      .optional(),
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
