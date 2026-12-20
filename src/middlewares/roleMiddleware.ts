import type { NextFunction, Request, Response } from "express";
import { pool } from "../db/index.ts";
import { fail } from "../utils/fail.ts";

import type { RowDataPacket } from "mysql2";
import type { UserRole } from "./authMiddleware.ts";

interface CampaignOwnerRow extends RowDataPacket {
  leader_id: number;
}

interface MemberRow extends RowDataPacket {
  status: "requested" | "approved" | "rejected";
}

interface ProofRow extends RowDataPacket {
  uploaded_by: number;
  leader_id: number;
}

export function requireRole(...roles: UserRole[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) return next(fail.unauthorized());
    if (!roles.includes(req.user.role)) {
      return next(fail.forbidden("Role tidak memiliki izin untuk aksi ini"));
    }
    next();
  };
}

export async function requireCampaignOwner(
  req: Request,
  _res: Response,
  next: NextFunction,
) {
  try {
    if (!req.user) return next(fail.unauthorized());
    const campaignId = Number(req.params.id);
    const [rows] = await pool.query<CampaignOwnerRow[]>(
      "select leader_id from campaigns where id = ? limit 1",
      [campaignId],
    );
    if (rows.length === 0)
      return next(fail.notFound("Kampanye tidak ditemukan"));
    if (rows[0].leader_id !== req.user.id) {
      return next(
        fail.forbidden("Hanya team leader pemilik kampanye yang diizinkan"),
      );
    }
    next();
  } catch (err) {
    next(err);
  }
}

export async function requireOwnerOrAdmin(
  req: Request,
  _res: Response,
  next: NextFunction,
) {
  try {
    if (!req.user) return next(fail.unauthorized());
    if (req.user.role === "admin") return next();

    const campaignId = Number(req.params.id);
    const [rows] = await pool.query<CampaignOwnerRow[]>(
      "select leader_id from campaigns where id = ? limit 1",
      [campaignId],
    );
    if (rows.length === 0)
      return next(fail.notFound("Kampanye tidak ditemukan"));
    if (rows[0].leader_id !== req.user.id) {
      return next(
        fail.forbidden("Hanya pemilik kampanye atau admin yang diizinkan"),
      );
    }
    next();
  } catch (err) {
    next(err);
  }
}

export async function requireApprovedMemberOrOwner(
  req: Request,
  _res: Response,
  next: NextFunction,
) {
  try {
    if (!req.user) return next(fail.unauthorized());
    if (req.user.role === "admin") return next();

    const campaignId = Number(req.params.id);
    const [campaigns] = await pool.query<CampaignOwnerRow[]>(
      "select leader_id from campaigns where id = ? limit 1",
      [campaignId],
    );
    if (campaigns.length === 0)
      return next(fail.notFound("Kampanye tidak ditemukan"));
    if (campaigns[0].leader_id === req.user.id) return next();

    const [members] = await pool.query<MemberRow[]>(
      "select status from campaign_members where campaign_id = ? and user_id = ? limit 1",
      [campaignId, req.user.id],
    );
    if (members.length === 0 || members[0].status !== "approved") {
      return next(
        fail.forbidden(
          "Hanya anggota tim yang sudah approved atau leader yang diizinkan",
        ),
      );
    }
    next();
  } catch (err) {
    next(err);
  }
}

export async function requireProofDeletePermission(
  req: Request,
  _res: Response,
  next: NextFunction,
) {
  try {
    if (!req.user) return next(fail.unauthorized());
    if (req.user.role === "admin") return next();

    const campaignId = Number(req.params.id);
    const proofId = Number(req.params.proofId);
    const [rows] = await pool.query<ProofRow[]>(
      `select cp.uploaded_by, c.leader_id
       from campaign_proofs cp
       join campaigns c on c.id = cp.campaign_id
       where cp.id = ? and cp.campaign_id = ? limit 1`,
      [proofId, campaignId],
    );
    if (rows.length === 0)
      return next(fail.notFound("Bukti penyaluran tidak ditemukan"));

    const isUploader = rows[0].uploaded_by === req.user.id;
    const isOwner = rows[0].leader_id === req.user.id;
    if (!isUploader && !isOwner) {
      return next(fail.forbidden("Tidak berhak menghapus bukti ini"));
    }
    next();
  } catch (err) {
    next(err);
  }
}
