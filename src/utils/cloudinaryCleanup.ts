import type { RowDataPacket } from "mysql2";
import { cloudinary } from "../config/cloudinary.ts";
import { pool } from "../db/index.ts";

type AssetFolder = "avatars" | "covers" | "proofs";

export async function deleteUnusedImage(url: string | null | undefined, folder: AssetFolder) {
  try {
    const prefix = `https://res.cloudinary.com/${process.env.CLOUDINARY_CLOUD_NAME}/image/upload/`;
    if (!url?.startsWith(prefix)) return;

    const path = url.slice(prefix.length).split(/[?#]/)[0];
    const publicId = path.match(new RegExp(`(?:^|/)(aksimudah/${folder}/[^/]+)\\.[a-z0-9]+$`, "i"))?.[1];
    if (!publicId) return;

    const [rows] = await pool.query<RowDataPacket[]>(
      `select 1 from \`user\` where instr(avatar_url, ?) > 0
       union all select 1 from campaigns where instr(cover_image, ?) > 0
       union all select 1 from campaign_proofs where instr(image_url, ?) > 0
       limit 1`,
      [`/${publicId}.`, `/${publicId}.`, `/${publicId}.`],
    );
    if (rows.length > 0) return;

    await cloudinary.uploader.destroy(publicId, { invalidate: true });
  } catch (err) {
    console.error("[CLOUDINARY] gagal menghapus gambar lama", err);
  }
}
