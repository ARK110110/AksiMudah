import crypto from "crypto";
import type { NextFunction, Request, Response } from "express";
import type { ResultSetHeader, RowDataPacket } from "mysql2";
import { pool } from "../db/index.ts";
import { fail } from "../utils/fail.ts";
import {
  createMidtransSnapTransaction,
  getMidtransConfig,
  getMidtransTransactionStatus,
  isMidtransPaid,
} from "../config/midtrans.ts";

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
        `select
           cc.*,
           case
             when cc.is_anonymous = 1 then 'Anonim'
             else coalesce(nullif(cc.donor_name, ''), u.full_name, 'Donatur Guest')
           end as donor_name
         from campaign_contributions cc
         left join \`user\` u on u.id = cc.user_id
         where cc.campaign_id = ?
         order by cc.created_at desc`,
        [campaignId],
      );
      return res.json({ success: true, data: rows });
    }

    const [rows] = await pool.query<RowDataPacket[]>(
      `select
         cc.id, cc.campaign_id, cc.type, cc.amount, cc.description,
         cc.status, cc.is_anonymous, cc.created_at,
         case when cc.is_anonymous = 1 then null else cc.user_id end as user_id,
         case
           when cc.is_anonymous = 1 then 'Anonim'
           else coalesce(nullif(cc.donor_name, ''), u.full_name, 'Anonim')
         end as donor_name
       from campaign_contributions cc
       left join \`user\` u on u.id = cc.user_id
       where cc.campaign_id = ? and cc.status = 'verified'
       order by cc.created_at desc`,
      [campaignId],
    );
    res.json({ success: true, data: rows });
  } catch (err) {
    next(err);
  }
}

async function assertCanContributeNonMoney(
  campaignId: number,
  userId: number,
  role: string,
) {
  if (role === "admin") return;

  const [campaigns] = await pool.query<RowDataPacket[]>(
    "select leader_id from campaigns where id = ? limit 1",
    [campaignId],
  );
  if (campaigns.length === 0) throw fail.notFound("Kampanye tidak ditemukan");
  if (Number(campaigns[0].leader_id) === userId) return;

  const [members] = await pool.query<RowDataPacket[]>(
    "select status from campaign_members where campaign_id = ? and user_id = ? limit 1",
    [campaignId, userId],
  );
  if (members.length === 0 || members[0].status !== "approved") {
    throw fail.forbidden(
      "Hanya anggota tim yang sudah approved atau leader yang diizinkan untuk kontribusi non-uang",
    );
  }
}

export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    const campaignId = Number(req.params.id);
    const input = req.body as {
      type: "money" | "goods" | "skill" | "labor";
      amount: number;
      description?: string | null;
      donor_name?: string;
      donor_email?: string;
      donor_phone?: string | null;
      is_anonymous?: boolean;
      goods_category?: string;
    };

    const [campaigns] = await pool.query<RowDataPacket[]>(
      "select id, title, leader_id, status, leader_contact, group_link, allowed_goods_categories from campaigns where id = ? limit 1",
      [campaignId],
    );
    if (campaigns.length === 0) throw fail.notFound("Kampanye tidak ditemukan");

    if (campaigns[0].status !== "active") {
      throw fail.badRequest("Kampanye belum aktif atau sudah selesai");
    }

    if (input.type !== "money") {
      if (!req.user) return next(fail.unauthorized());
      await assertCanContributeNonMoney(campaignId, req.user.id, req.user.role);

      const goodsCategory =
        input.type === "goods" ? (input.goods_category ?? null) : null;
      const allowed = campaigns[0].allowed_goods_categories as string | null;
      if (
        input.type === "goods" &&
        allowed &&
        (!goodsCategory || !allowed.split(",").includes(goodsCategory))
      ) {
        throw fail.badRequest(
          "Kategori barang ini tidak diterima oleh kampanye",
        );
      }

      const [result] = await pool.query<ResultSetHeader>(
        `insert into campaign_contributions
          (campaign_id, user_id, donor_name, type, amount, description, status, is_anonymous, goods_category)
         values (?, ?, ?, ?, ?, ?, 'pledged', ?, ?)`,
        [
          campaignId,
          req.user.id,
          input.is_anonymous ? null : input.donor_name?.trim() || null,
          input.type,
          input.amount,
          input.description ?? null,
          input.is_anonymous ? 1 : 0,
          goodsCategory,
        ],
      );
      const [rows] = await pool.query<RowDataPacket[]>(
        "select * from campaign_contributions where id = ? limit 1",
        [result.insertId],
      );
      const contact = {
        leader_contact: campaigns[0].leader_contact as string,
        group_link: campaigns[0].group_link as string | null,
      };
      return res
        .status(201)
        .json({
          success: true,
          data: { contribution: rows[0], snap: null, contact },
        });
    }

    let userId: number | null = null;
    let customer = {
      firstName: input.donor_name?.trim() || "Donatur AksiMudah",
      email: input.donor_email?.trim() || "",
      phone: input.donor_phone ?? null,
    };

    if (req.user) {
      userId = req.user.id;
      const [users] = await pool.query<RowDataPacket[]>(
        "select full_name, email, phone from `user` where id = ? limit 1",
        [userId],
      );
      if (users.length === 0) throw fail.notFound("User tidak ditemukan");
      customer = {
        firstName: (users[0].full_name as string) || customer.firstName,
        email: (users[0].email as string) || customer.email,
        phone: (users[0].phone as string | null) ?? customer.phone,
      };
    }

    if (!customer.email) {
      throw fail.badRequest(
        "Email donatur wajib diisi untuk donasi tanpa login",
      );
    }

    const orderId = `AKSI-${campaignId}-${Date.now()}-${crypto
      .randomBytes(3)
      .toString("hex")}`;
    const snap = await createMidtransSnapTransaction({
      orderId,
      grossAmount: input.amount,
      customer,
      itemName: `Donasi ${campaigns[0].title as string}`,
    });

    const [result] = await pool.query<ResultSetHeader>(
      `insert into campaign_contributions
        (campaign_id, user_id, donor_name, type, amount, description, status, midtrans_order_id, payment_status, snap_token, is_anonymous)
       values (?, ?, ?, 'money', ?, ?, 'pledged', ?, 'pending', ?, ?)`,
      [
        campaignId,
        userId,
        input.is_anonymous ? null : input.donor_name?.trim() || null,
        input.amount,
        input.description ?? null,
        orderId,
        snap.token,
        input.is_anonymous ? 1 : 0,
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
      "select id, status, payment_status from campaign_contributions where id = ? and campaign_id = ? limit 1",
      [contribId, campaignId],
    );
    if (rows.length === 0) throw fail.notFound("Kontribusi tidak ditemukan");
    if (REVERSED.includes(rows[0].payment_status)) {
      throw fail.badRequest(
        "Pembayaran sudah dibatalkan, tidak bisa diverifikasi",
      );
    }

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

export async function remove(req: Request, res: Response, next: NextFunction) {
  try {
    const campaignId = Number(req.params.id);
    const contribId = Number(req.params.contribId);

    const [result] = await pool.query<ResultSetHeader>(
      `delete from campaign_contributions
       where id = ? and campaign_id = ? and type = 'goods' and status = 'pledged'`,
      [contribId, campaignId],
    );
    if (result.affectedRows === 0) {
      throw fail.badRequest(
        "Hanya donasi barang yang belum diverifikasi yang bisa dihapus",
      );
    }
    res.json({ success: true, data: { id: contribId } });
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
    const user = req.user;
    if (!user) return next(fail.unauthorized());

    const contribId = Number(req.params.contribId);
    if (!Number.isInteger(contribId) || contribId <= 0) {
      throw fail.badRequest("ID kontribusi tidak valid");
    }

    const [rows] = await pool.query<RowDataPacket[]>(
      `select id, campaign_id, user_id, midtrans_order_id, payment_status, status
       from campaign_contributions where id = ? limit 1`,
      [contribId],
    );
    if (rows.length === 0) throw fail.notFound("Kontribusi tidak ditemukan");
    if (user.role !== "admin" && rows[0].user_id !== user.id) {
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
