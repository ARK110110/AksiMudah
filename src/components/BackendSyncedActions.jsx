"use client";

import { useState } from "react";
import {
  categoriesApi,
  campaignsApi,
  membershipsApi,
} from "../services/aksimudahApi";

export function CategoryAdminPanel({ categories = [], token, onChanged }) {
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  async function handleAdd(e) {
    e.preventDefault();
    if (!name.trim()) return;
    setBusy(true);
    setMsg("");
    try {
      await categoriesApi.create(name.trim(), token);
      setName("");
      setMsg("Kategori ditambahkan.");
      onChanged?.();
    } catch (err) {
      setMsg(err?.message || "Gagal menambah kategori.");
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(id) {
    setBusy(true);
    setMsg("");
    try {
      await categoriesApi.remove(id, token);
      setMsg("Kategori dihapus.");
      onChanged?.();
    } catch (err) {
      setMsg(err?.message || "Gagal menghapus kategori.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4 rounded-2xl border border-olive/25 bg-surface p-5">
      <div className="flex items-center justify-between">
        <h4 className="font-bold text-evergreen">Kelola Kategori (Backend Sync)</h4>
        {msg && <span className="text-xs font-semibold text-olive">{msg}</span>}
      </div>
      <form onSubmit={handleAdd} className="flex gap-2">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Nama kategori baru..."
          className="h-10 flex-1 rounded-xl border border-olive/30 bg-canvas px-3 text-sm"
        />
        <button
          type="submit"
          disabled={busy}
          className="rounded-xl bg-evergreen px-4 text-sm font-bold text-cream disabled:opacity-60"
        >
          Tambah
        </button>
      </form>
      <div className="flex flex-wrap gap-2">
        {categories.map((cat) => (
          <span
            key={cat.id}
            className="inline-flex items-center gap-2 rounded-full bg-cream px-3 py-1 text-xs font-semibold text-carbon"
          >
            {cat.name}
            <button
              type="button"
              disabled={busy}
              onClick={() => handleDelete(cat.id)}
              className="text-red-700 hover:underline"
              aria-label={`Hapus ${cat.name}`}
            >
              ×
            </button>
          </span>
        ))}
      </div>
    </div>
  );
}

export function CampaignLifecycleBar({ campaign, token, onChanged }) {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  async function handleComplete() {
    if (!campaign?.id) return;
    setBusy(true);
    setMsg("");
    try {
      await campaignsApi.complete(campaign.id, token);
      setMsg("Kampanye ditandai selesai.");
      onChanged?.();
    } catch (err) {
      setMsg(err?.message || "Gagal menyelesaikan kampanye.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      {campaign?.status === "active" && (
        <button
          type="button"
          disabled={busy}
          onClick={handleComplete}
          className="rounded-full bg-evergreen px-4 py-2 text-xs font-bold text-cream hover:bg-evergreen-deep disabled:opacity-60"
        >
          {busy ? "Menyimpan..." : "Tandai Selesai"}
        </button>
      )}
      {msg && <span className="text-xs font-semibold text-olive">{msg}</span>}
    </div>
  );
}

export function MembershipActions({ campaignId, members = [], token, onChanged }) {
  const [busyId, setBusyId] = useState(null);

  async function setStatus(memberId, status) {
    setBusyId(memberId);
    try {
      await membershipsApi.updateStatus(campaignId, memberId, status, token);
      onChanged?.();
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-2">
      {members.map((m) => (
        <div
          key={m.id}
          className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-olive/15 bg-canvas px-3 py-2 text-xs"
        >
          <div>
            <p className="font-bold text-carbon">
              {m.full_name || m.user_name || `User #${m.user_id}`}
            </p>
            <p className="text-carbon/70">{m.donation_plan || "Relawan tim"}</p>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="rounded-full bg-cream px-2.5 py-0.5 font-semibold">
              {m.status}
            </span>
            {m.status !== "approved" && (
              <button
                type="button"
                disabled={busyId === m.id}
                onClick={() => setStatus(m.id, "approved")}
                className="rounded-lg bg-evergreen px-2.5 py-1 font-bold text-cream"
              >
                Approve
              </button>
            )}
            {m.status !== "rejected" && (
              <button
                type="button"
                disabled={busyId === m.id}
                onClick={() => setStatus(m.id, "rejected")}
                className="rounded-lg border border-red-300 bg-red-50 px-2.5 py-1 font-bold text-red-700"
              >
                Reject
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
