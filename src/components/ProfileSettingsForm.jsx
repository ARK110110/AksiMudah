"use client";

import { useState } from "react";
import { authApi } from "../services/aksimudahApi";

export default function ProfileSettingsForm({ user, token, onUpdated }) {
  const [form, setForm] = useState({
    full_name: user?.full_name || "",
    phone: user?.phone || "",
    avatar_url: user?.avatar_url || "",
  });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    setError("");
    try {
      const payload = {
        full_name: form.full_name.trim(),
        phone: form.phone.trim() || null,
        avatar_url: form.avatar_url.trim() || null,
      };
      const res = await authApi.updateMe(payload, token);
      const nextUser = res?.user || res?.data || res;
      setMessage("Profil berhasil diperbarui.");
      onUpdated?.(nextUser);
    } catch (err) {
      setError(err?.message || "Gagal memperbarui profil.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-2xl border border-olive/25 bg-surface p-5"
    >
      <div className="flex items-center justify-between">
        <h4 className="font-bold text-evergreen">Pengaturan Profil</h4>
        {user?.age_tier && (
          <span className="rounded-full bg-cream px-3 py-0.5 text-xs font-bold text-carbon">
            Tier {user.age_tier}
          </span>
        )}
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <label className="block text-xs font-semibold text-carbon">
          Nama Lengkap
          <input
            required
            value={form.full_name}
            onChange={(e) => setForm((f) => ({ ...f, full_name: e.target.value }))}
            className="mt-1 h-10 w-full rounded-xl border border-olive/30 bg-canvas px-3 text-sm"
          />
        </label>
        <label className="block text-xs font-semibold text-carbon">
          Nomor HP
          <input
            value={form.phone}
            onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
            className="mt-1 h-10 w-full rounded-xl border border-olive/30 bg-canvas px-3 text-sm"
          />
        </label>
        <label className="block text-xs font-semibold text-carbon">
          Avatar URL
          <input
            type="url"
            value={form.avatar_url}
            onChange={(e) => setForm((f) => ({ ...f, avatar_url: e.target.value }))}
            placeholder="https://..."
            className="mt-1 h-10 w-full rounded-xl border border-olive/30 bg-canvas px-3 text-sm"
          />
        </label>
      </div>

      {error && <p className="text-xs font-semibold text-red-700">{error}</p>}
      {message && <p className="text-xs font-semibold text-evergreen">{message}</p>}

      <button
        type="submit"
        disabled={saving}
        className="rounded-full bg-evergreen px-5 py-2 text-xs font-bold text-cream hover:bg-evergreen-deep disabled:opacity-60"
      >
        {saving ? "Menyimpan..." : "Simpan Perubahan"}
      </button>
    </form>
  );
}
