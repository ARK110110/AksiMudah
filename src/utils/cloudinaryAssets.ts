import type { RowDataPacket } from "mysql2";
import { cloudinary } from "../config/cloudinary.ts";
import { pool } from "../db/index.ts";

function getPublicId(url: string): string | null {
  try {
    const parsed = new URL(url);
    if (parsed.hostname !== "res.cloudinary.com") return null;
    const [cloud, resource, delivery, ...rest] = parsed.pathname.split("/").filter(Boolean);
    if (cloud !== process.env.CLOUDINARY_CLOUD_NAME) return null;
    if (resource !== "image" || delivery !== "upload") return null;

    const version = rest.findIndex((part) => /^v\d+$/.test(part));
    if (version < 0) return null;
    const id = decodeURIComponent(rest.slice(version + 1).join("/")).replace(/\.[a-z0-9]+$/i, "");

    // Hanya aset milik aplikasi ini.
    return id.startsWith("aksimudah/") || /^user_[a-z0-9_-]+$/.test(id) ? id : null;
  } catch {
    return null;
  }
}

// Panggil SETELAH baris database diubah/dihapus. Tidak pernah melempar error.
export async function deleteImageIfUnused(url: string | null | undefined): Promise<void> {
  const publicId = url ? getPublicId(url) : null;
  if (!publicId) return;

  try {
    const pattern = `%/${publicId.replace(/[\\%_]/g, "\\$&")}.%`;
    const [used] = await pool.query<RowDataPacket[]>(
      `select 1 from \`user\` where avatar_url like ?
       union all select 1 from campaigns where cover_image like ?
       union all select 1 from campaign_proofs where image_url like ?
       limit 1`,
      [pattern, pattern, pattern]
    );
    if (used.length > 0) return;
    await cloudinary.uploader.destroy(publicId, { invalidate: true });
  } catch (err) {
    console.error("[CLOUDINARY_DELETE]", publicId, err);
  }
}
