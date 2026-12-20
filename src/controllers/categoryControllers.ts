import type { NextFunction, Request, Response } from "express";
import type { ResultSetHeader, RowDataPacket } from "mysql2";
import { pool } from "../db/index.ts";
import { fail } from "../utils/fail.ts";

export async function list(_req: Request, res: Response, next: NextFunction) {
  try {
    const [rows] = await pool.query<RowDataPacket[]>(
      "select id, name from categories order by name asc"
    );
    res.json({ success: true, data: rows });
  } catch (err) {
    next(err);
  }
}

export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    const name = req.body.name;
    const [existing] = await pool.query<RowDataPacket[]>(
      "select id, name from categories where lower(name) = lower(?) limit 1",
      [name]
    );
    if (existing.length > 0) throw fail.conflict("Nama kategori sudah ada");

    const [result] = await pool.query<ResultSetHeader>(
      "insert into categories (name) values (?)",
      [name]
    );
    res.status(201).json({ success: true, data: { id: result.insertId, name } });
  } catch (err) {
    next(err);
  }
}

export async function remove(req: Request, res: Response, next: NextFunction) {
  try {
    const id = Number(req.params.id);
    const [result] = await pool.query<ResultSetHeader>(
      "delete from categories where id = ?",
      [id]
    );
    if (result.affectedRows === 0) throw fail.notFound("Kategori tidak ditemukan");
    res.json({ success: true, data: { deleted: true, id } });
  } catch (err: unknown) {
    const mysqlErr = err as { errno?: number };
    if (mysqlErr?.errno === 1451) {
      return next(fail.conflict("Kategori tidak bisa dihapus karena masih dipakai kampanye"));
    }
    next(err);
  }
}
