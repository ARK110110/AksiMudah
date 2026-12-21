import crypto from "crypto";
import type { NextFunction, Request, Response } from "express";
import type { ResultSetHeader, RowDataPacket } from "mysql2";
import { pool } from "../db/index.ts";
import { fail } from "../utils/fail.ts";
import {
  createMidtransSnapTransaction,
  getMidtransConfig,
  getMidtransTransactionStatus,
} from "../config/midtrans.ts";
import {
  isMidtransPaid,
  mapMidtransToContributionStatus,
  verifyMidtransSignaturePayload,
} from "../utils/midtransStatus.ts";

async function syncCampaignCollectedAmount(campaignId: number) {
  const safeCampaignId = Number(campaignId);
  if (!Number.isInteger(safeCampaignId) || safeCampaignId <= 0) return;

  await pool.query(
    `update campaigns c
     set c.collected_amount = coalesce((
       select sum(amount)
       from campaign_contributions
       where campaign_id = ?
         and type = 'money'
         and status = 'verified'
     ), 0)
     where c.id = ?`,
    [safeCampaignId, safeCampaignId],
  );
}

async function applyMidtransStatus(status: {
  order_id: string;
  transaction_status: string;
  fraud_status?: string;
  gross_amount: string | number;
}) {
  const [rows] = await pool.query<RowDataPacket[]>(
    `select id, campaign_id, amount, status, payment_status
     from campaign_contributions
     where midtrans_order_id = ? limit 1`,
    [status.order_id],
  );

  if (rows.length === 0) {
    return { ignored: true, reason: "order_not_found" as const };
  }

  const row = rows[0];
  const expectedAmount = Math.round(Number(row.amount));
  const incomingAmount = Math.round(Number(status.gross_amount));

  if (Number.isNaN(incomingAmount) || incomingAmount !== expectedAmount) {
    throw fail.badRequest("Nominal gross_amount tidak cocok dengan order");
  }

  const mapped = mapMidtransToContributionStatus(
    status.transaction_status,
    status.fraud_status,
  );

  await pool.query(
    `update campaign_contributions
     set payment_status = ?,
         status = case when ? = 'verified' then 'verified' else status end
     where id = ?`,
    [status.transaction_status, mapped.contributionStatus, row.id],
  );

  if (
    mapped.isFinalSuccess ||
    isMidtransPaid(status.transaction_status, status.fraud_status)
  ) {
    await syncCampaignCollectedAmount(Number(row.campaign_id));
  }

  return {
    ignored: false,
    order_id: status.order_id,
    payment_status: status.transaction_status,
    status: mapped.contributionStatus,
  };
}

export async function list(req: Request, res: Response, next: NextFunction) {
  try {
    const campaignId = Number(req.params.id);
    const [campaigns] = await pool.query<RowDataPacket[]>(
      "select leader_id from campaigns where id = ? limit 1",
      [campaignId],
    );
    if (campaigns.length === 0) throw fail.notFound("Kampanye tidak ditemukan");

    const isPrivileged =
      req.user &&
      (req.user.role === "admin" || req.user.id === campaigns[0].leader_id);

    if (isPrivileged) {
      const [rows] = await pool.query<RowDataPacket[]>(
        `select cc.*, u.full_name as donor_name
         from campaign_contributions cc
         join \`user\` u on u.id = cc.user_id
         where cc.campaign_id = ?
         order by cc.created_at desc`,
        [campaignId],
      );
      return res.json({ success: true, data: rows });
    }

    const [rows] = await pool.query<RowDataPacket[]>(
      `select cc.id, cc.campaign_id, cc.type, cc.amount, cc.description, cc.status, cc.created_at, u.full_name as donor_name
       from campaign_contributions cc
       join \`user\` u on u.id = cc.user_id
       where cc.campaign_id = ? and cc.status = 'verified'
       order by cc.created_at desc`,
      [campaignId],
    );
    res.json({ success: true, data: rows });
  } catch (err) {
    next(err);
  }
}

export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) return next(fail.unauthorized());
    const campaignId = Number(req.params.id);
    const userId = req.user.id;
    const input = req.body as {
      type: "money" | "goods" | "skill" | "labor";
      amount: number;
      description?: string | null;
    };

    const [campaigns] = await pool.query<RowDataPacket[]>(
      "select id, title from campaigns where id = ? limit 1",
      [campaignId],
    );
    if (campaigns.length === 0) throw fail.notFound("Kampanye tidak ditemukan");

    const [users] = await pool.query<RowDataPacket[]>(
      "select full_name, email, phone from `user` where id = ? limit 1",
      [userId],
    );
    if (users.length === 0) throw fail.notFound("User tidak ditemukan");

    if (input.type !== "money") {
      const [result] = await pool.query<ResultSetHeader>(
        `insert into campaign_contributions
          (campaign_id, user_id, type, amount, description, status)
         values (?, ?, ?, ?, ?, 'pledged')`,
        [
          campaignId,
          userId,
          input.type,
          input.amount,
          input.description ?? null,
        ],
      );
      const [rows] = await pool.query<RowDataPacket[]>(
        "select * from campaign_contributions where id = ? limit 1",
        [result.insertId],
      );
      return res
        .status(201)
        .json({ success: true, data: { contribution: rows[0], snap: null } });
    }

    const orderId = `AKSI-${campaignId}-${Date.now()}-${crypto.randomBytes(3).toString("hex")}`;
    const snap = await createMidtransSnapTransaction({
      orderId,
      grossAmount: input.amount,
      customer: {
        firstName: users[0].full_name as string,
        email: users[0].email as string,
        phone: (users[0].phone as string | null) ?? null,
      },
      itemName: `Donasi ${campaigns[0].title as string}`,
    });

    const [result] = await pool.query<ResultSetHeader>(
      `insert into campaign_contributions
        (campaign_id, user_id, type, amount, description, status, midtrans_order_id, payment_status, snap_token)
       values (?, ?, 'money', ?, ?, 'pledged', ?, 'pending', ?)`,
      [
        campaignId,
        userId,
        input.amount,
        input.description ?? null,
        orderId,
        snap.token,
      ],
    );

    const [rows] = await pool.query<RowDataPacket[]>(
      "select * from campaign_contributions where id = ? limit 1",
      [result.insertId],
    );

    res
      .status(201)
      .json({ success: true, data: { contribution: rows[0], snap } });
  } catch (err) {
    next(err);
  }
}

export async function verify(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) return next(fail.unauthorized());
    const campaignId = Number(req.params.id);
    const contribId = Number(req.params.contribId);

    const [rows] = await pool.query<RowDataPacket[]>(
      "select id, status from campaign_contributions where id = ? and campaign_id = ? limit 1",
      [contribId, campaignId],
    );
    if (rows.length === 0) throw fail.notFound("Kontribusi tidak ditemukan");

    await pool.query(
      `update campaign_contributions
       set status = 'verified', verified_by = ?
       where id = ? and campaign_id = ?`,
      [req.user.id, contribId, campaignId],
    );

    await syncCampaignCollectedAmount(campaignId);

    const [updated] = await pool.query<RowDataPacket[]>(
      "select * from campaign_contributions where id = ? limit 1",
      [contribId],
    );
    res.json({ success: true, data: updated[0] });
  } catch (err) {
    next(err);
  }
}

export async function midtransNotification(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const payload = req.body ?? {};
    const { serverKey } = getMidtransConfig();

    if (!verifyMidtransSignaturePayload(payload, serverKey)) {
      return res.status(403).json({
        success: false,
        code: "FORBIDDEN",
        message: "Signature Midtrans tidak valid",
      });
    }

    const liveStatus = await getMidtransTransactionStatus(
      String(payload.order_id),
    );
    if (!liveStatus) {
      return res.status(200).json({
        success: true,
        data: { ignored: true, reason: "unknown_or_test_transaction" },
      });
    }

    const result = await applyMidtransStatus(liveStatus);
    return res.status(200).json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
}

export async function syncPaymentStatus(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const contribId = Number(req.params.contribId);
    const [rows] = await pool.query<RowDataPacket[]>(
      `select id, campaign_id, midtrans_order_id, payment_status, status
       from campaign_contributions
       where id = ? limit 1`,
      [contribId],
    );

    if (rows.length === 0) throw fail.notFound("Kontribusi tidak ditemukan");

    const row = rows[0];
    if (!row.midtrans_order_id) {
      return res.json({ success: true, data: row });
    }

    const liveStatus = await getMidtransTransactionStatus(
      String(row.midtrans_order_id),
    );
    if (liveStatus) {
      await applyMidtransStatus(liveStatus);
    }

    const [fresh] = await pool.query<RowDataPacket[]>(
      "select * from campaign_contributions where id = ? limit 1",
      [contribId],
    );
    return res.json({ success: true, data: fresh[0] });
  } catch (err) {
    next(err);
  }
}
