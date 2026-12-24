import type { Request, Response, NextFunction } from "express";
import { z } from "zod";
import { fail } from "../utils/fail.ts";

type FieldErrors = Record<string, string[]>;

function toFieldErrors(
  issues: readonly { path: readonly PropertyKey[]; message: string }[],
): FieldErrors {
  const out: FieldErrors = {};
  for (const issue of issues) {
    const path = issue.path.map(String);
    const key =
      path.length > 1
        ? path[0] === "body"
          ? path.slice(1).join(".")
          : path.join(".")
        : path[0] ?? "_";
    (out[key] ??= []).push(issue.message);
  }
  return out;
}

export function validate(schema: z.ZodTypeAny) {
  return (req: Request, _res: Response, next: NextFunction) => {
    const parsed = schema.safeParse({
      body: req.body,
      params: req.params,
      query: req.query,
    });
    if (!parsed.success) {
      return next(
        fail.badRequest("Validasi input gagal", toFieldErrors(parsed.error.issues)),
      );
    }

    const data = parsed.data as {
      body?: unknown;
      params?: Record<string, unknown>;
      query?: Record<string, unknown>;
    };
    if (data.body !== undefined) req.body = data.body;
    if (data.params !== undefined) {
      req.params = data.params as unknown as Request["params"];
    }
    if (data.query !== undefined) {
      Object.defineProperty(req, "query", {
        value: data.query,
        writable: true,
        configurable: true,
        enumerable: true,
      });
    }
    next();
  };
}
