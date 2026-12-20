import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { pool } from "../db/index.ts";
import { fail } from "../utils/fail.ts";
import type { RowDataPacket } from "mysql2";

export type UserRole = "user" | "team_leader" | "admin";

export interface JwtUserPayload {
  id: number;
  role: UserRole;
}

declare global {
  namespace Express {
    interface Request {
      user?: JwtUserPayload;
    }
  }
}

interface UserRow extends RowDataPacket {
  id: number;
  role: UserRole;
}

function extractToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) return null;
  return header.slice(7).trim();
}

export async function requireAuth(req: Request, _res: Response, next: NextFunction) {
  try {
    const token = extractToken(req);
    if (!token) throw fail.unauthorized("Token Bearer tidak ditemukan");

    const decoded = jwt.verify(token, process.env.JWT_SECRET as string) as JwtUserPayload;
    const [rows] = await pool.query<UserRow[]>(
      "select id, role from `user` where id = ? limit 1",
      [decoded.id]
    );

    if (rows.length === 0) throw fail.unauthorized("Akun tidak ditemukan");

    req.user = { id: rows[0].id, role: rows[0].role };
    next();
  } catch (err) {
    if (err instanceof jwt.JsonWebTokenError) {
      return next(fail.unauthorized("Token tidak valid atau kedaluwarsa"));
    }
    next(err);
  }
}

export async function optionalAuth(req: Request, _res: Response, next: NextFunction) {
  const token = extractToken(req);
  if (!token) return next();

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET as string) as JwtUserPayload;
    const [rows] = await pool.query<UserRow[]>(
      "select id, role from `user` where id = ? limit 1",
      [decoded.id]
    );
    if (rows.length > 0) {
      req.user = { id: rows[0].id, role: rows[0].role };
    }
  } catch {
    // Abaikan token invalid pada route publik opsional
  }
  next();
}
