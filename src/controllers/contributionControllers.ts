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
} from "../utils/midtransStatus.ts";

const NOT_FINAL_PAID = ["pending", "authorize"];
const REVERSED = [
  "refund",
  "partial_refund",
  "chargeback",
  "partial_chargeback",
];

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

function isValidSignature(
  payload: {
    order_id?: string;
    status_code?: string;
    gross_amount?: string;
    signature_key?: string;
  },
  serverKey: string,
): boolean {
  const { order_id, status_code, gross_amount, signature_key } = payload;
  if (
    !order_id ||
    !status_code ||
    !gross_amount ||
    !signature_key ||
    !serverKey
  ) {
    return false;
  }

  const rawSignature = `${order_id}${status_code}${gross_amount}${serverKey}`;
  const expected = crypto
    .createHash("sha512")
    .update(rawSignature)
    .digest("hex")
    .toLowerCase();

  const received = String(signature_key).trim().toLowerCase();
  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(received, "utf8");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

async function applyMidtransStatus(status: {
  order_id: string;
  transaction_status: string;
  fraud_status?: string;
  gross_amount: string | number;
}) {
  const [rows] = await pool.query<RowDataPacket[]>(
    `select id, campaign_id, amount, status
     from campaign_contributions
     where midtrans_order_id = ? limit 1`,
    [status.order_id],
  );
  if (rows.length === 0) {
    return { ignored: true, reason: "order_not_found" as const };
  }

  const row = rows[0];
  const expected = Math.round(Number(row.amount));
  const incoming = Math.round(Number(status.gross_amount));
  if (Number.isNaN(incoming) || incoming !== expected) {
    throw fail.badRequest("Nominal gross_amount tidak cocok dengan order");
  }

  const paid = isMidtransPaid(status.transaction_status, status.fraud_status);
  const reversed = REVERSED.includes(status.transaction_status);

  await pool.query(
    `update campaign_contributions
     set payment_status = ?,
         status = case
           when ? = 1 then 'verified'
           when ? = 1 then 'pledged'
           else status
         end
     where id = ?
       and not (payment_status in ('settlement','capture') and ? in ('pending','authorize'))`,
    [
      status.transaction_status,
      paid ? 1 : 0,
      reversed ? 1 : 0,
      row.id,
      NOT_FINAL_PAID.includes(status.transaction_status)
        ? status.transaction_status
        : "-",
    ],
  );

  await syncCampaignCollectedAmount(Number(row.campaign_id));

  const [fresh] = await pool.query<RowDataPacket[]>(
    "select payment_status, status from campaign_contributions where id = ? limit 1",
    [row.id],
  );
  return {
    ignored: false,
    order_id: status.order_id,
    payment_status: fresh[0].payment_status,
    status: fresh[0].status,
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
      "select id, title, leader_id from campaigns where id = ? limit 1",
      [campaignId],
    );
    if (campaigns.length === 0) throw fail.notFound("Kampanye tidak ditemukan");

    const [users] = await pool.query<RowDataPacket[]>(
      "select full_name, email, phone from `user` where id = ? limit 1",
      [userId],
    );
    if (users.length === 0) throw fail.notFound("User tidak ditemukan");

    if (input.type !== "money") {
      const isPrivileged =
        req.user.role === "admin" || Number(campaigns[0].leader_id) === userId;
      if (!isPrivileged) {
        const [members] = await pool.query<RowDataPacket[]>(
          "select status from campaign_members where campaign_id = ? and user_id = ? limit 1",
          [campaignId, userId],
        );
        if (members.length === 0 || members[0].status !== "approved") {
          throw fail.forbidden(
            "Untuk kontribusi barang, keahlian, atau tenaga, Anda harus bergabung dan disetujui di tim kampanye terlebih dahulu.",
          );
        }
      }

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

    const orderId = `AKSI-${campaignId}-${Date.now()}-${crypto
      .randomBytes(3)
      .toString("hex")}`;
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
    const payload = (req.body ?? {}) as {
      order_id?: string;
      status_code?: string;
      gross_amount?: string;
      signature_key?: string;
      transaction_status?: string;
      fraud_status?: string;
    };

    const orderId =
      typeof payload.order_id === "string" ? payload.order_id : "";
    if (!orderId || orderId.startsWith("payment_notif_test_")) {
      return res.status(200).json({ success: true, message: "ok" });
    }

    const { serverKey } = getMidtransConfig();
    const signatureOk = isValidSignature(payload, serverKey);

    let live: Awaited<ReturnType<typeof getMidtransTransactionStatus>> = null;
    try {
      live = await getMidtransTransactionStatus(orderId);
    } catch (e) {
      console.error("MIDTRANS_STATUS_API_FAIL", orderId, (e as Error).message);
    }

    if (!live && !signatureOk) {
      console.error("MIDTRANS_WEBHOOK_REJECTED", {
        orderId,
        keyLen: serverKey.length,
        keyLast4: serverKey.slice(-4),
        sigPrefix: String(payload.signature_key ?? "").slice(0, 12),
      });
      return res
        .status(403)
        .json({ success: false, message: "Invalid signature key" });
    }

    const effective = live ?? {
      order_id: orderId,
      transaction_status: String(payload.transaction_status ?? ""),
      fraud_status: payload.fraud_status,
      gross_amount: String(payload.gross_amount ?? "0"),
    };

    const result = await applyMidtransStatus(effective);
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
      `select id, campaign_id, user_id, midtrans_order_id, payment_status, status
   from campaign_contributions where id = ? limit 1`,
      [contribId],
    );
    if (rows.length === 0) throw fail.notFound("Kontribusi tidak ditemukan");
    if (req.user!.role !== "admin" && rows[0].user_id !== req.user!.id) {
      throw fail.forbidden("Bukan kontribusi Anda");
    }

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

// hapus ini nanti (percobaan untuk memperbaiki bug midtrans)

export function debugMidtransKey(_req: Request, res: Response) {
  const { serverKey, isProduction } = getMidtransConfig();
  res.json({
    length: serverKey.length,
    first14: serverKey.slice(0, 14),
    last4: serverKey.slice(-4),
    isProduction,
    vercelEnv: process.env.VERCEL_ENV,
    vercelCommit: process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7),
  });
}
