import type { NextFunction, Request, Response } from "express";
import type { ResultSetHeader, RowDataPacket } from "mysql2";
import { pool } from "../db/index.ts";
import { fail } from "../utils/fail.ts";
import { calculateAge } from "../utils/age.ts";
import { deleteUnusedImage } from "../utils/cloudinaryCleanup.ts";
import type { JwtUserPayload } from "../middlewares/authMiddleware.ts";

interface CampaignRow extends RowDataPacket {
  id: number;
  leader_id: number;
  category_id: number;
  title: string;
  cover_image: string | null;
  beneficiary_name: string;
  location: string;
  description: string;
  target_amount: number;
  collected_amount: number;
  leader_contact: string;
  group_link: string | null;
  needs_mentoring: number | boolean;
  status: string;
  created_at: Date | string;
}

async function fetchCampaignById(campaignId: number, user?: JwtUserPayload) {
  const [rows] = await pool.query<CampaignRow[]>(
    `select
      c.*, cat.name as category_name,
      u.full_name as leader_name, u.avatar_url as leader_avatar_url,
        (
          select count(*) from campaign_members
          where campaign_id = c.id and status = 'approved'
        ) as members_count,
      coalesce((
        select sum(amount) from campaign_contributions
        where campaign_id = c.id and type = 'money' and status = 'verified'
      ), 0) as live_collected_amount,
      (
        select count(distinct coalesce(concat('u', user_id), concat('n', lower(donor_name)), concat('c', id)))
        from campaign_contributions
        where campaign_id = c.id and status = 'verified'
      ) as donor_count
     from campaigns c
     join categories cat on cat.id = c.category_id
     join \`user\` u on u.id = c.leader_id
     where c.id = ? limit 1`,
    [campaignId]
  );
  if (rows.length === 0) throw fail.notFound("Kampanye tidak ditemukan");

  const campaign = rows[0];
  if (
    campaign.status !== "active" &&
    campaign.status !== "completed" &&
    user?.role !== "admin" &&
    user?.id !== campaign.leader_id
  ) {
    throw fail.notFound("Kampanye tidak ditemukan");
  }
  let canSeeGroupLink = false;

  if (user) {
    if (user.role === "admin" || user.id === campaign.leader_id) {
      canSeeGroupLink = true;
    } else {
      const [memberRows] = await pool.query<RowDataPacket[]>(
        "select status from campaign_members where campaign_id = ? and user_id = ? limit 1",
        [campaignId, user.id]
      );
      if (memberRows.length > 0 && memberRows[0].status === "approved") {
        canSeeGroupLink = true;
      }
    }
  }

  const { group_link, ...rest } = campaign;
  return {
    ...rest,
    collected_amount: Number((campaign as RowDataPacket).live_collected_amount ?? 0),
    group_link: canSeeGroupLink ? group_link : null,
    leader_contact: canSeeGroupLink ? campaign.leader_contact : null,
  };
}

export async function list(req: Request, res: Response, next: NextFunction) {
  try {
    const category_id = req.query.category_id ? Number(req.query.category_id) : undefined;
    const status = req.query.status as string | undefined;
    const search = req.query.search as string | undefined;

    const wheres: string[] = [];
    const params: unknown[] = [];

    if (category_id) {
      wheres.push("c.category_id = ?");
      params.push(category_id);
    }
    if (status) {
      wheres.push("c.status = ?");
      params.push(status);
    } else {
      wheres.push("c.status = 'active'");
    }
    if (search) {
      wheres.push("(c.title like ? or c.location like ? or c.beneficiary_name like ?)");
      const q = `%${search}%`;
      params.push(q, q, q);
    }

    if (req.user?.role !== "admin") {
      wheres.push("(c.status in ('active', 'completed') or c.leader_id = ?)");
      params.push(req.user?.id ?? 0);
    }

    const sql = `
      select
        c.id, c.leader_id, c.category_id, cat.name as category_name,
        c.title, c.cover_image, c.beneficiary_name, c.location, c.description,
        c.target_amount,
        coalesce(sum_v.verified_money, 0) as collected_amount,
        c.needs_mentoring, c.status, c.created_at, c.allowed_goods_categories,
        u.full_name as leader_name, u.avatar_url as leader_avatar_url,
        (
          select count(*) from campaign_members
          where campaign_id = c.id and status = 'approved'
        ) as members_count,
        (
          select count(distinct coalesce(concat('u', user_id), concat('n', lower(donor_name)), concat('c', id)))
          from campaign_contributions
          where campaign_id = c.id and status = 'verified'
        ) as donor_count
      from campaigns c
      join categories cat on cat.id = c.category_id
      join \`user\` u on u.id = c.leader_id
      left join (
        select campaign_id, sum(amount) as verified_money
        from campaign_contributions
        where type = 'money' and status = 'verified'
        group by campaign_id
      ) sum_v on sum_v.campaign_id = c.id
      ${wheres.length ? `where ${wheres.join(" and ")}` : ""}
      order by c.created_at desc
    `;

    const [rows] = await pool.query<RowDataPacket[]>(sql, params);
    res.json({ success: true, data: rows });
  } catch (err) {
    next(err);
  }
}

export async function getById(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await fetchCampaignById(Number(req.params.id), req.user);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) return next(fail.unauthorized());
    const leaderId = req.user.id;
    const actorRole = req.user.role;
    const input = req.body;

    const [catRows] = await pool.query<RowDataPacket[]>(
      "select id from categories where id = ? limit 1",
      [input.category_id]
    );
    if (catRows.length === 0) throw fail.badRequest("category_id tidak valid");

    const [userRows] = await pool.query<RowDataPacket[]>(
      "select birth_date from `user` where id = ? limit 1",
      [leaderId]
    );
    if (userRows.length === 0) throw fail.notFound("User tidak ditemukan");

    const age = calculateAge(userRows[0].birth_date as Date | string);
    if (age < 13) {
      throw fail.forbidden("Minimal usia untuk membuat kampanye adalah 13 tahun");
    }
    const targetCap = age < 18 ? 2_000_000 : 50_000_000;
    if (!input.needs_mentoring && input.target_amount > targetCap) {
      throw fail.badRequest(
        `Target kampanye maksimal Rp ${targetCap.toLocaleString("id-ID")} untuk usia Anda. Aktifkan mode mentor untuk target lebih besar`
      );
    }

    const [result] = await pool.query<ResultSetHeader>(
      `insert into campaigns
        (leader_id, category_id, title, cover_image, beneficiary_name, location, description,
         target_amount, collected_amount, leader_contact, group_link, needs_mentoring, status, allowed_goods_categories)
       values (?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?, ?, ?)`,
      [
        leaderId,
        input.category_id,
        input.title,
        input.cover_image ?? null,
        input.beneficiary_name,
        input.location,
        input.description,
        input.target_amount,
        input.leader_contact,
        input.group_link ?? null,
        input.needs_mentoring ? 1 : 0,
        "pending_approval",
        input.allowed_goods_categories?.join(",") ?? null,
      ]
    );

    const data = await fetchCampaignById(result.insertId, {
      id: leaderId,
      role: actorRole,
    });
    res.status(201).json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function update(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) return next(fail.unauthorized());
    const campaignId = Number(req.params.id);
    if (!Number.isInteger(campaignId) || campaignId <= 0) {
      throw fail.badRequest("ID kampanye tidak valid");
    }

    const [existingRows] = await pool.query<CampaignRow[]>(
      "select id, leader_id, cover_image from campaigns where id = ? limit 1",
      [campaignId]
    );
    if (existingRows.length === 0) throw fail.notFound("Kampanye tidak ditemukan");
    if (
      req.user.role !== "admin" &&
      Number(existingRows[0].leader_id) !== req.user.id
    ) {
      throw fail.forbidden("Hanya pemilik kampanye yang diizinkan");
    }

    const input = req.body;
    const sets: string[] = [];
    const params: unknown[] = [];

    if (input.description !== undefined) {
      sets.push("description = ?");
      params.push(input.description);
    }
    if (input.leader_contact !== undefined) {
      sets.push("leader_contact = ?");
      params.push(input.leader_contact);
    }
    if (input.group_link !== undefined) {
      sets.push("group_link = ?");
      params.push(input.group_link);
    }
    if (input.cover_image !== undefined) {
      sets.push("cover_image = ?");
      params.push(input.cover_image);
    }

    let oldCover: string | null = null;
    if (input.cover_image !== undefined) {
      const [current] = await pool.query<RowDataPacket[]>(
        "select cover_image from campaigns where id = ? limit 1",
        [campaignId]
      );
      oldCover = current[0]?.cover_image ?? null;
    }

    if (sets.length > 0) {
      params.push(campaignId);
      await pool.query(`update campaigns set ${sets.join(", ")} where id = ?`, params);
    }
    if (oldCover !== input.cover_image) await deleteUnusedImage(oldCover, "covers");

    const data = await fetchCampaignById(campaignId, req.user);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function resubmit(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) return next(fail.unauthorized());
    const campaignId = Number(req.params.id);
    if (!Number.isInteger(campaignId) || campaignId <= 0) {
      throw fail.badRequest("ID kampanye tidak valid");
    }

    const [rows] = await pool.query<CampaignRow[]>(
      "select id, leader_id, status from campaigns where id = ? limit 1",
      [campaignId]
    );
    if (rows.length === 0) throw fail.notFound("Kampanye tidak ditemukan");
    if (
      req.user.role !== "admin" &&
      Number(rows[0].leader_id) !== req.user.id
    ) {
      throw fail.forbidden("Hanya pemilik kampanye yang diizinkan");
    }

    const [result] = await pool.query<ResultSetHeader>(
      "update campaigns set status = 'pending_approval' where id = ? and status = 'needs_revision'",
      [campaignId]
    );
    if (result.affectedRows === 0) {
      throw fail.badRequest("Hanya kampanye berstatus Perlu Revisi yang bisa diajukan ulang");
    }

    const data = await fetchCampaignById(campaignId, req.user);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function complete(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) return next(fail.unauthorized());
    const campaignId = Number(req.params.id);

    const [rows] = await pool.query<CampaignRow[]>(
      "select id, status from campaigns where id = ? limit 1",
      [campaignId]
    );
    if (rows.length === 0) throw fail.notFound("Kampanye tidak ditemukan");
    if (rows[0].status !== "active") {
      throw fail.badRequest("Kampanye hanya bisa diselesaikan dari status active");
    }

    await pool.query("update campaigns set status = 'completed' where id = ?", [campaignId]);
    const data = await fetchCampaignById(campaignId, req.user);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function deactivate(req: Request, res: Response, next: NextFunction) {
  try {
    const campaignId = Number(req.params.id);
    const [result] = await pool.query<ResultSetHeader>(
      "update campaigns set status = 'inactive' where id = ? and status = 'active'",
      [campaignId]
    );
    if (result.affectedRows === 0) {
      throw fail.badRequest("Hanya kampanye berstatus Aktif yang bisa dinonaktifkan");
    }

    const data = await fetchCampaignById(campaignId, req.user);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function stats(_req: Request, res: Response, next: NextFunction) {
  try {
    const [rows] = await pool.query<RowDataPacket[]>("select count(*) as total from campaigns where status in ('active', 'completed')");
    res.json({ success: true, data: { total: Number(rows[0].total) } });
  } catch (err) {
    next(err);
  }
}
