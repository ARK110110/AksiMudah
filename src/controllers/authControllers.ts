import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import type { NextFunction, Request, Response } from "express";
import type { ResultSetHeader, RowDataPacket } from "mysql2";
import { pool } from "../db/index.ts";
import { fail } from "../utils/fail.ts";
import { calculateAge } from "../utils/age.ts";
import { deleteImageIfUnused } from "../utils/cloudinaryAssets.ts";
import type { UserRole } from "../middlewares/authMiddleware.ts";
import type { UserProfile } from "../types/authTypes.ts";

interface DbUserRow extends RowDataPacket {
  id: number;
  full_name: string;
  email: string;
  phone: string | null;
  avatar_url?: string | null;
  password_hash: string;
  birth_date: Date | string;
  role: UserRole;
  created_at: Date | string;
}

function toUserProfile(row: DbUserRow): UserProfile {
  const birthDateStr =
    row.birth_date instanceof Date
      ? row.birth_date.toISOString().slice(0, 10)
      : String(row.birth_date).slice(0, 10);
  const age = calculateAge(birthDateStr);

  return {
    id: row.id,
    full_name: row.full_name,
    email: row.email,
    phone: row.phone,
    avatar_url: row.avatar_url ?? null,
    birth_date: birthDateStr,
    age,
    age_tier: age < 18 ? "<18" : "18+",
    role: row.role,
    created_at:
      row.created_at instanceof Date
        ? row.created_at.toISOString()
        : String(row.created_at),
  };
}

function signToken(id: number, role: UserRole): string {
  return jwt.sign({ id, role }, process.env.JWT_SECRET as string, {
    expiresIn: "7d",
  });
}

export async function register(req: Request, res: Response, next: NextFunction) {
  try {
    const { full_name, phone, password, birth_date } = req.body;
    const email = String(req.body.email).toLowerCase();

const [existing] = await pool.query<RowDataPacket[]>(
      "select id from `user` where email = ? limit 1",
      [email]
    );
    if (existing.length > 0) throw fail.conflict("Email sudah terdaftar");

    const parsedBirthDate = new Date(`${birth_date}T00:00:00Z`);
    if (
      Number.isNaN(parsedBirthDate.getTime()) ||
      parsedBirthDate.toISOString().slice(0, 10) !== birth_date
    ) {
      throw fail.badRequest("Tanggal lahir tidak valid");
    }

    const age = calculateAge(String(birth_date));
    if (age > 100) {
      throw fail.badRequest("Tahun lahir tidak valid. Usia maksimal 100 tahun");
    }
    if (age < 13) {
      throw fail.forbidden("Minimal usia untuk mendaftar adalah 13 tahun");
    }
    
    const passwordHash = await bcrypt.hash(password, 10);
    const [result] = await pool.query<ResultSetHeader>(
      `insert into \`user\` (full_name, email, phone, password_hash, birth_date, role)
       values (?, ?, ?, ?, ?, 'user')`,
      [full_name, email, phone ?? null, passwordHash, birth_date]
    );

    const [rows] = await pool.query<DbUserRow[]>(
      `select id, full_name, email, phone, avatar_url, password_hash, birth_date, role, created_at
       from \`user\` where id = ? limit 1`,
      [result.insertId]
    );

    const user = toUserProfile(rows[0]);
    res.status(201).json({ success: true, data: { token: signToken(user.id, user.role), user } });
  } catch (err) {
    next(err);
  }
}

export async function login(req: Request, res: Response, next: NextFunction) {
  try {
    const email = String(req.body.email).toLowerCase();
    const { password } = req.body;

    const [rows] = await pool.query<DbUserRow[]>(
      `select id, full_name, email, phone, avatar_url, password_hash, birth_date, role, created_at
       from \`user\` where email = ? limit 1`,
      [email]
    );
    if (rows.length === 0) throw fail.unauthorized("Email atau password salah");

    const match = await bcrypt.compare(password, rows[0].password_hash);
    if (!match) throw fail.unauthorized("Email atau password salah");

    const user = toUserProfile(rows[0]);
    res.json({ success: true, data: { token: signToken(user.id, user.role), user } });
  } catch (err) {
    next(err);
  }
}

export async function me(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) return next(fail.unauthorized());
    const [rows] = await pool.query<DbUserRow[]>(
      `select id, full_name, email, phone, avatar_url, password_hash, birth_date, role, created_at
       from \`user\` where id = ? limit 1`,
      [req.user.id]
    );
    if (rows.length === 0) throw fail.notFound("Akun tidak ditemukan");
    res.json({ success: true, data: toUserProfile(rows[0]) });
  } catch (err) {
    next(err);
  }
}

function assertValidBirthDate(birthDate: string) {
  const parsed = new Date(`${birthDate}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== birthDate) {
    throw fail.badRequest("Tanggal lahir tidak valid");
  }
  const age = calculateAge(birthDate);
  if (age > 100) throw fail.badRequest("Tahun lahir tidak valid. Usia maksimal 100 tahun");
  if (age < 13) throw fail.badRequest("Usia minimal 13 tahun");
}

export async function updateMe(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) return next(fail.unauthorized());
    const sets: string[] = [];
    const params: unknown[] = [];

    if (req.body.full_name !== undefined) {
      sets.push("full_name = ?");
      params.push(req.body.full_name);
    }
    if (req.body.phone !== undefined) {
      sets.push("phone = ?");
      params.push(req.body.phone);
    }
    if (req.body.avatar_url !== undefined) {
      sets.push("avatar_url = ?");
      params.push(req.body.avatar_url);
    }

    if (req.body.birth_date !== undefined) {
      assertValidBirthDate(req.body.birth_date);
      sets.push("birth_date = ?");
      params.push(req.body.birth_date);
    }

    let previousAvatar: string | null = null;
    if (req.body.avatar_url !== undefined) {
      const [current] = await pool.query<DbUserRow[]>(
        "select avatar_url from `user` where id = ? limit 1",
        [req.user.id]
      );
      previousAvatar = current[0]?.avatar_url ?? null;
    }

    if (sets.length > 0) {
      params.push(req.user.id);
      await pool.query(`update \`user\` set ${sets.join(", ")} where id = ?`, params);
    }

    if (previousAvatar !== req.body.avatar_url) await deleteImageIfUnused(previousAvatar);

    const [rows] = await pool.query<DbUserRow[]>(
      `select id, full_name, email, phone, avatar_url, password_hash, birth_date, role, created_at
       from \`user\` where id = ? limit 1`,
      [req.user.id]
    );
    if (rows.length === 0) throw fail.notFound("Akun tidak ditemukan");
    res.json({ success: true, data: toUserProfile(rows[0]) });
  } catch (err) {
    next(err);
  }
}

export async function changePassword(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) return next(fail.unauthorized());
    const { current_password, new_password } = req.body;

    const [rows] = await pool.query<DbUserRow[]>(
      "select password_hash from `user` where id = ? limit 1",
      [req.user.id]
    );
    if (rows.length === 0) throw fail.notFound("Akun tidak ditemukan");
    if (!(await bcrypt.compare(current_password, rows[0].password_hash))) {
      throw fail.badRequest("Password saat ini salah");
    }

    const passwordHash = await bcrypt.hash(new_password, 10);
    await pool.query("update `user` set password_hash = ? where id = ?", [passwordHash, req.user.id]);
    res.json({ success: true, data: { updated: true } });
  } catch (err) {
    next(err);
  }
}
