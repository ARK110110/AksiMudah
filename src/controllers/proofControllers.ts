import type { NextFunction, Request, Response } from "express";
import type { ResultSetHeader, RowDataPacket } from "mysql2";
import { pool } from "../db/index.ts";
import { fail } from "../utils/fail.ts";
import { deleteUnusedImage } from "../utils/cloudinaryCleanup.ts";

export async function list(req: Request, res: Response, next: NextFunction) {
  try {
    const campaignId = Number(req.params.id);
    const [rows] = await pool.query<RowDataPacket[]>(
      `select cp.*, u.full_name as uploader_name
       from campaign_proofs cp
       join \`user\` u on u.id = cp.uploaded_by
       where cp.campaign_id = ?
       order by cp.created_at desc`,
      [campaignId]
    );
    res.json({ success: true, data: rows });
  } catch (err) {
    next(err);
  }
}

export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) return next(fail.unauthorized());
    const file = req.file as (Express.Multer.File & { path?: string }) | undefined;
    const imageUrl = file?.path;
    if (!imageUrl) return next(fail.badRequest("File gambar bukti wajib diunggah"));

    const campaignId = Number(req.params.id);
    const [campaigns] = await pool.query<RowDataPacket[]>(
      "select leader_id from campaigns where id = ? limit 1",
      [campaignId]
    );
    if (campaigns.length === 0) throw fail.notFound("Kampanye tidak ditemukan");

    const verifiedByLeader = Number(campaigns[0].leader_id) === req.user.id ? 1 : 0;

    const [result] = await pool.query<ResultSetHeader>(
      `insert into campaign_proofs (campaign_id, uploaded_by, image_url, caption, verified_by_leader)
       values (?, ?, ?, ?, ?)`,
      [campaignId, req.user.id, imageUrl, req.body.caption ?? null, verifiedByLeader]
    );

    const [rows] = await pool.query<RowDataPacket[]>(
      "select * from campaign_proofs where id = ? limit 1",
      [result.insertId]
    );
    res.status(201).json({ success: true, data: rows[0] });
  } catch (err) {
    next(err);
  }
}

export async function verify(req: Request, res: Response, next: NextFunction) {
  try {
    const campaignId = Number(req.params.id);
    const proofId = Number(req.params.proofId);

    const [rows] = await pool.query<RowDataPacket[]>(
      "select id from campaign_proofs where id = ? and campaign_id = ? limit 1",
      [proofId, campaignId]
    );
    if (rows.length === 0) throw fail.notFound("Bukti penyaluran tidak ditemukan");

    await pool.query(
      "update campaign_proofs set verified_by_leader = 1 where id = ? and campaign_id = ?",
      [proofId, campaignId]
    );

    const [updated] = await pool.query<RowDataPacket[]>(
      "select * from campaign_proofs where id = ? limit 1",
      [proofId]
    );
    res.json({ success: true, data: updated[0] });
  } catch (err) {
    next(err);
  }
}

export async function remove(req: Request, res: Response, next: NextFunction) {
  try {
    const campaignId = Number(req.params.id);
    const proofId = Number(req.params.proofId);

    const [proofs] = await pool.query<RowDataPacket[]>(
      "select image_url from campaign_proofs where id = ? and campaign_id = ? limit 1",
      [proofId, campaignId]
    );

    const [result] = await pool.query<ResultSetHeader>(
      "delete from campaign_proofs where id = ? and campaign_id = ?",
      [proofId, campaignId]
    );
    if (result.affectedRows === 0) throw fail.notFound("Bukti penyaluran tidak ditemukan");
    await deleteUnusedImage(proofs[0]?.image_url, "proofs");
    res.json({ success: true, data: { deleted: true, id: proofId } });
  } catch (err) {
    next(err);
  }
}
