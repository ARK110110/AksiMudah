import type { NextFunction, Request, Response } from "express";
import type { ResultSetHeader, RowDataPacket } from "mysql2";
import { pool } from "../db/index.ts";
import { fail } from "../utils/fail.ts";
import { calculateAge } from "../utils/age.ts";
import type { QualificationStatus } from "../types/leaderQualificationTypes.ts";

type GuarantorRelation =
  | "orang_tua"
  | "guru_pembimbing"
  | "wali_kelas"
  | "rekan_tim"
  | "kontak_darurat";

interface QualificationRow extends RowDataPacket {
  id: number;
  user_id: number;
  responsibility_answers: string;
  motivation_reason: string;
  guarantor_name: string | null;
  guarantor_phone: string | null;
  guarantor_relation: GuarantorRelation | null;
  guarantor_confirmed: number | boolean;
  guarantor_confirmed_at: Date | string | null;
  guarantor_note: string | null;
  verification_note: string | null;
  interview_date: Date | string | null;
  status: QualificationStatus;
  reviewed_by: number | null;
  created_at: Date | string;
}

function toMySQLDatetime(dateOrIso: Date | string): string {
  return new Date(dateOrIso).toISOString().slice(0, 19).replace("T", " ");
}

export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) return next(fail.unauthorized());
    const userId = req.user.id;
    const input = req.body as {
      responsibility_answers: string;
      motivation_reason: string;
      guarantor_name?: string | null;
      guarantor_phone?: string | null;
      guarantor_relation?: GuarantorRelation | null;
    };

    const [users] = await pool.query<RowDataPacket[]>(
      "select birth_date from `user` where id = ? limit 1",
      [userId],
    );
    if (users.length === 0) throw fail.notFound("User tidak ditemukan");

    const age = calculateAge(users[0].birth_date as Date | string);
    if (age < 13) {
      throw fail.forbidden(
        "Minimal usia 13 tahun untuk mengajukan kualifikasi leader",
      );
    }

    const guarantorName = input.guarantor_name?.trim() || null;
    const guarantorPhone = input.guarantor_phone?.trim() || null;
    const guarantorRelation = input.guarantor_relation ?? null;

    if (age < 18) {
      if (!guarantorName || !guarantorPhone || !guarantorRelation) {
        throw fail.badRequest(
          "Usia 13-17 wajib mengisi nama, nomor kontak, dan hubungan penjamin/pendamping",
        );
      }
    }

    const [active] = await pool.query<RowDataPacket[]>(
      `select id from leader_qualifications
       where user_id = ? and status in ('pending', 'interview') limit 1`,
      [userId],
    );
    if (active.length > 0) {
      throw fail.conflict(
        "Masih ada pengajuan kualifikasi leader yang sedang diproses",
      );
    }

    const [result] = await pool.query<ResultSetHeader>(
      `insert into leader_qualifications
        (user_id, responsibility_answers, motivation_reason,
         guarantor_name, guarantor_phone, guarantor_relation,
         guarantor_confirmed, status)
       values (?, ?, ?, ?, ?, ?, 0, 'pending')`,
      [
        userId,
        input.responsibility_answers,
        input.motivation_reason,
        guarantorName,
        guarantorPhone,
        guarantorRelation,
      ],
    );

    const [rows] = await pool.query<QualificationRow[]>(
      "select * from leader_qualifications where id = ? limit 1",
      [result.insertId],
    );
    res.status(201).json({ success: true, data: rows[0] });
  } catch (err) {
    next(err);
  }
}

export async function me(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) return next(fail.unauthorized());
    const [rows] = await pool.query<QualificationRow[]>(
      "select * from leader_qualifications where user_id = ? order by created_at desc",
      [req.user.id],
    );
    res.json({ success: true, data: rows });
  } catch (err) {
    next(err);
  }
}

export async function list(req: Request, res: Response, next: NextFunction) {
  try {
    const status = req.query.status as QualificationStatus | undefined;

    if (status) {
      const [rows] = await pool.query<QualificationRow[]>(
        `select lq.*, u.full_name, u.email, u.birth_date
         from leader_qualifications lq
         join \`user\` u on u.id = lq.user_id
         where lq.status = ?
         order by lq.created_at desc`,
        [status],
      );
      return res.json({ success: true, data: rows });
    }

    const [rows] = await pool.query<QualificationRow[]>(
      `select lq.*, u.full_name, u.email, u.birth_date
       from leader_qualifications lq
       join \`user\` u on u.id = lq.user_id
       order by lq.created_at desc`,
    );
    res.json({ success: true, data: rows });
  } catch (err) {
    next(err);
  }
}

export async function review(req: Request, res: Response, next: NextFunction) {
  const conn = await pool.getConnection();
  try {
    if (!req.user) return next(fail.unauthorized());
    const qualificationId = Number(req.params.id);
    const adminId = req.user.id;
    const input = req.body as {
      status: QualificationStatus;
      verification_note?: string | null;
      interview_date?: string | null;
      guarantor_confirmed?: boolean;
      guarantor_note?: string | null;
    };

    await conn.beginTransaction();

    const [rows] = await conn.query<QualificationRow[]>(
      "select * from leader_qualifications where id = ? for update",
      [qualificationId],
    );
    if (rows.length === 0)
      throw fail.notFound("Pengajuan kualifikasi tidak ditemukan");

    const current = rows[0];

    const [applicants] = await conn.query<RowDataPacket[]>(
      "select birth_date from `user` where id = ? limit 1",
      [current.user_id],
    );
    if (applicants.length === 0) throw fail.notFound("Pelamar tidak ditemukan");

    const applicantAge = calculateAge(applicants[0].birth_date as Date | string);

    const nextGuarantorConfirmed =
      typeof input.guarantor_confirmed === "boolean"
        ? input.guarantor_confirmed
        : Boolean(current.guarantor_confirmed);

    if (
      input.status === "approved" &&
      applicantAge >= 13 &&
      applicantAge < 18 &&
      !nextGuarantorConfirmed
    ) {
      throw fail.badRequest(
        "Penjamin/pendamping wajib dikonfirmasi admin sebelum menyetujui leader usia 13-17",
      );
    }

    const nextGuarantorConfirmedAt =
      typeof input.guarantor_confirmed === "boolean"
        ? input.guarantor_confirmed
          ? toMySQLDatetime(new Date())
          : null
        : current.guarantor_confirmed_at
          ? toMySQLDatetime(current.guarantor_confirmed_at)
          : null;

    const nextGuarantorNote =
      input.guarantor_note !== undefined
        ? input.guarantor_note
        : current.guarantor_note;

    let nextInterviewDate = current.interview_date;
    if (input.interview_date !== undefined) {
      nextInterviewDate = input.interview_date
        ? toMySQLDatetime(input.interview_date)
        : null;
    } else if (input.status === "interview" && !current.interview_date) {
      const WIB_MS = 7 * 60 * 60 * 1000;
      const wib = new Date(Date.now() + WIB_MS);
      wib.setUTCDate(wib.getUTCDate() + 2);
      wib.setUTCHours(10, 0, 0, 0);
      const autoDate = new Date(wib.getTime() - WIB_MS);
      nextInterviewDate = toMySQLDatetime(autoDate.toISOString());
    }

    const nextNote =
      input.verification_note !== undefined
        ? input.verification_note
        : current.verification_note;

    await conn.query(
      `update leader_qualifications
       set status = ?, verification_note = ?, interview_date = ?, reviewed_by = ?,
           guarantor_confirmed = ?, guarantor_confirmed_at = ?, guarantor_note = ?
       where id = ?`,
      [
        input.status,
        nextNote,
        nextInterviewDate,
        adminId,
        nextGuarantorConfirmed ? 1 : 0,
        nextGuarantorConfirmedAt,
        nextGuarantorNote,
        qualificationId,
      ],
    );

    if (input.status === "approved") {
      await conn.query(
        "update `user` set role = 'team_leader' where id = ? and role <> 'admin'",
        [current.user_id],
      );
    }

    const [updated] = await conn.query<QualificationRow[]>(
      "select * from leader_qualifications where id = ? limit 1",
      [qualificationId],
    );

    await conn.commit();
    res.json({ success: true, data: updated[0] });
  } catch (err) {
    await conn.rollback();
    next(err);
  } finally {
    conn.release();
  }
}