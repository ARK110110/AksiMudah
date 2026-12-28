// Daftar gambar yatim:  npx tsx scripts/cleanupImages.ts
// Hapus permanen:       npx tsx scripts/cleanupImages.ts --hapus
// WAJIB memakai database produksi. Database lain akan membuat gambar terpakai terlihat yatim.
import type { RowDataPacket } from "mysql2";
import { pool } from "../src/db/index.ts";
import { cloudinary } from "../src/config/cloudinary.ts";

const apply = process.argv.includes("--hapus");
const oneHourAgo = Date.now() - 60 * 60 * 1000;

const [rows] = await pool.query<RowDataPacket[]>(
  `select avatar_url as url from \`user\` where avatar_url is not null
   union all select cover_image from campaigns where cover_image is not null
   union all select image_url from campaign_proofs`
);
const used = rows.map((r) => decodeURIComponent(String(r.url)));
if (used.length === 0) throw new Error("Database tidak berisi gambar sama sekali. Dibatalkan.");

const orphans: string[] = [];
for (const prefix of ["aksimudah/", "user_"]) {
  let cursor: string | undefined;
  do {
    const page = await cloudinary.api.resources({
      type: "upload",
      prefix,
      max_results: 500,
      next_cursor: cursor,
    });
    for (const asset of page.resources) {
      const isUsed = used.some((url) => url.includes(`/${asset.public_id}.`));
      if (!isUsed && Date.parse(asset.created_at) < oneHourAgo) orphans.push(asset.public_id);
    }
    cursor = page.next_cursor;
  } while (cursor);
}

console.log(orphans.join("\n"));
console.log(`${orphans.length} gambar yatim.`);

if (apply) {
  for (let i = 0; i < orphans.length; i += 100) {
    await cloudinary.api.delete_resources(orphans.slice(i, i + 100), { invalidate: true });
  }
  console.log("Selesai dihapus.");
}
await pool.end();
