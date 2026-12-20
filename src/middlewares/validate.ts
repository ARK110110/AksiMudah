import type { Request, Response, NextFunction } from "express";
import { z } from "zod";
import { fail } from "../utils/fail.ts";

export function validate(schema: z.ZodTypeAny) {
  return (req: Request, _res: Response, next: NextFunction) => {
    const parsed = schema.safeParse({
      body: req.body,
      params: req.params,
      query: req.query,
    });
    if (!parsed.success) {
      return next(
        fail.badRequest("Validasi input gagal", parsed.error.flatten().fieldErrors)
      );
    }
    next();
  };
}