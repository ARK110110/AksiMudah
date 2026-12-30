import type { NextFunction, Request, Response } from "express";
import type { ResultSetHeader, RowDataPacket } from "mysql2";
import { pool } from "../db/index.ts";
import { fail } from "../utils/fail.ts";

export async function requestJoin(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) return next(fail.unauthorized());
    const campaignId = Number(req.params.id);
    const userId = req.user.id;
    const donationPlan = req.body.donation_plan;

    const [campaigns] = await pool.query<RowDataPacket[]>(
      "select id, status from campaigns where id = ? limit 1",
      [campaignId]
    );
    if (campaigns.length === 0) throw fail.notFound("Kampanye tidak ditemukan");

    const [existing] = await pool.query<RowDataPacket[]>(
      "select id, status from campaign_members where campaign_id = ? and user_id = ? limit 1",
      [campaignId, userId]
    );
    if (campaigns[0].status !== "active") {
      throw fail.badRequest("Pengajuan hanya untuk kampanye aktif");
    }
    if (existing.length > 0 && existing[0].status !== "rejected") {
      throw fail.conflict("Anda sudah mengajukan keanggotaan di kampanye ini");
    }

    const existingId = existing[0]?.id as number | undefined;
    let memberId: number;

    if (existingId !== undefined) {
      await pool.query(
        "update campaign_members set donation_plan = ?, status = 'requested' where id = ?",
        [donationPlan, existingId]
      );
      memberId = existingId;
    } else {
      const [result] = await pool.query<ResultSetHeader>(
        `insert into campaign_members (campaign_id, user_id, donation_plan, status)
         values (?, ?, ?, 'requested')`,
        [campaignId, userId, donationPlan]
      );
      memberId = result.insertId;
    }

    const [rows] = await pool.query<RowDataPacket[]>(
      "select * from campaign_members where id = ? limit 1",
      [memberId]
    );
    res.status(201).json({ success: true, data: rows[0] });
  } catch (err) {
    next(err);
  }
}

export async function list(req: Request, res: Response, next: NextFunction) {
  try {
    const campaignId = Number(req.params.id);
    const [rows] = await pool.query<RowDataPacket[]>(
      `select cm.*, u.full_name, u.email, u.phone
       from campaign_members cm
       join \`user\` u on u.id = cm.user_id
       where cm.campaign_id = ?
       order by cm.created_at desc`,
      [campaignId]
    );
    res.json({ success: true, data: rows });
  } catch (err) {
    next(err);
  }
}

export async function updateStatus(req: Request, res: Response, next: NextFunction) {
  try {
    const campaignId = Number(req.params.id);
    const memberId = Number(req.params.memberId);
    const status = req.body.status as "approved" | "rejected";

    const [rows] = await pool.query<RowDataPacket[]>(
      "select id from campaign_members where id = ? and campaign_id = ? limit 1",
      [memberId, campaignId]
    );
    if (rows.length === 0) throw fail.notFound("Data anggota tidak ditemukan");

    const approvedAtSql = status === "approved" ? "current_timestamp" : "null";
    await pool.query(
      `update campaign_members
       set status = ?, approved_at = ${approvedAtSql}
       where id = ? and campaign_id = ?`,
      [status, memberId, campaignId]
    );

    const [updated] = await pool.query<RowDataPacket[]>(
      "select * from campaign_members where id = ? limit 1",
      [memberId]
    );
    res.json({ success: true, data: updated[0] });
  } catch (err) {
    next(err);
  }
}

export async function myMemberships(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) return next(fail.unauthorized());
    const [rows] = await pool.query<RowDataPacket[]>(
      `select
        cm.id, cm.campaign_id, cm.donation_plan, cm.status, cm.approved_at, cm.created_at,
        c.title, c.location, c.status as campaign_status,
        case when cm.status = 'approved' then c.group_link else null end as group_link
       from campaign_members cm
       join campaigns c on c.id = cm.campaign_id
       where cm.user_id = ?
       order by cm.created_at desc`,
      [req.user.id]
    );
    res.json({ success: true, data: rows });
  } catch (err) {
    next(err);
  }
}
