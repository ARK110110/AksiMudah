import type { NextFunction, Request, Response } from "express";
import { fail } from "../utils/fail.ts";
import { deleteImageIfUnused } from "../utils/cloudinaryAssets.ts";

export async function discardUpload(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) return next(fail.unauthorized());
    const url = String(req.body?.url ?? "");
    // Hanya unggahan milik pengguna ini; aset yang masih dipakai tidak akan terhapus.
    const own = [`/user_${req.user.id}_`, `/cover_${req.user.id}_`].some((mark) => url.includes(mark));
    if (!own) throw fail.badRequest("URL unggahan tidak valid");

    await deleteImageIfUnused(url);
    res.json({ success: true, data: { discarded: true } });
  } catch (err) {
    next(err);
  }
}
