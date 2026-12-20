import type { NextFunction, Request, Response } from "express";
import type { ResultSetHeader, RowDataPacket } from "mysql2";
import { pool } from "../db/index.ts";
import { fail } from "../utils/fail.ts";

export async function list(req: Request, res: Response, next: NextFunction) {
  try {
    const campaignId = Number(req.params.id);
    const [rows] = await pool.query<RowDataPacket[]>(
      `select cr.*, u.full_name as reviewer_name
       from campaign_reviews cr
       join \`user\` u on u.id = cr.reviewed_by
       where cr.campaign_id = ?
       order by cr.created_at desc`,
      [campaignId]
    );
    res.json({ success: true, data: rows });
  } catch (err) {
    next(err);
  }
}

export async function create(req: Request, res: Response, next: NextFunction) {
  const conn = await pool.getConnection();
  try {
    if (!req.user) return next(fail.unauthorized());
    const campaignId = Number(req.params.id);
    const adminId = req.user.id;
    const input = req.body as {
      status: "pending" | "needs_revision" | "approved" | "rejected";
      note?: string | null;
    };

    await conn.beginTransaction();

    const [campaigns] = await conn.query<RowDataPacket[]>(
      "select id from campaigns where id = ? for update",
      [campaignId]
    );
    if (campaigns.length === 0) throw fail.notFound("Kampanye tidak ditemukan");

    const [result] = await conn.query<ResultSetHeader>(
      `insert into campaign_reviews (campaign_id, reviewed_by, status, note)
       values (?, ?, ?, ?)`,
      [campaignId, adminId, input.status, input.note ?? null]
    );

    const statusMap: Record<string, string | null> = {
      approved: "active",
      needs_revision: "needs_revision",
      rejected: "rejected",
      pending: null,
    };
    const nextCampaignStatus = statusMap[input.status];
    if (nextCampaignStatus) {
      await conn.query("update campaigns set status = ? where id = ?", [
        nextCampaignStatus,
        campaignId,
      ]);
    }

    const [rows] = await conn.query<RowDataPacket[]>(
      "select * from campaign_reviews where id = ? limit 1",
      [result.insertId]
    );

    await conn.commit();
    res.status(201).json({ success: true, data: rows[0] });
  } catch (err) {
    await conn.rollback();
    next(err);
  } finally {
    conn.release();
  }
}
