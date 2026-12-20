"use client";

import { useState } from "react";
import { Icon } from "./Icon";
import { contributionService } from "@/services/endpoints";

const PRESETS = [50000, 150000, 500000];

const TABS = [
  { id: "money", label: "Uang", icon: "payments" },
  { id: "goods", label: "Barang", icon: "inventory_2" },
  { id: "skill", label: "Keahlian", icon: "handyman" },
  { id: "labor", label: "Tenaga", icon: "groups" },
];

export function ContributionPanel({ campaignId, onSuccess }) {
  const [type, setType] = useState("money");
  const [amount, setAmount] = useState(150000);
  const [description, setDescription] = useState("");
  const [schedule, setSchedule] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);

    try {
      const payload =
        type === "money"
          ? { type: "money", amount: Number(amount), description: "Donasi Midtrans Snap" }
          : {
              type,
              amount: 1,
              description: `${description}${schedule ? ` (Jadwal: ${schedule})` : ""}`.trim(),
            };

      const res = await contributionService.create(campaignId, payload);
      if (type === "money" && res?.data?.snap?.redirect_url) {
        setFeedback({
          type: "success",
          text: `Order Midtrans dibuat (${res.data.contribution.midtrans_order_id}). Buka Snap: ${res.data.snap.redirect_url}`,
        });
      } else {
        setFeedback({
          type: "success",
          text: "Komitmen kontribusi (Pledged) berhasil dicatat dan menunggu verifikasi Leader.",
        });
      }
      setDescription("");
      setSchedule("");
      if (onSuccess) onSuccess();
    } catch (err) {
      setFeedback({
        type: "error",
        text:
          err.status === 403
            ? "Hanya anggota tim yang disetujui atau Leader yang dapat mengirim kontribusi (403)."
            : err.message || "Gagal mengirim kontribusi.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="rounded-2xl bg-surface-elevated border border-outline p-6 flex flex-col gap-5">
      <h2 className="font-headline text-2xl font-semibold text-on-surface">
        Beri Kontribusi
      </h2>

      <div
        role="tablist"
        aria-label="Jenis kontribusi"
        className="grid grid-cols-4 gap-1.5 p-1 rounded-xl bg-surface-card border border-outline"
      >
        {TABS.map((tab) => {
          const active = type === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setType(tab.id)}
              className={`px-2 py-2 rounded-lg font-label text-xs font-semibold flex items-center justify-center gap-1 ${
                active
                  ? "bg-primary text-on-primary"
                  : "text-on-surface-secondary hover:text-on-surface"
              }`}
            >
              <Icon name={tab.icon} className="text-sm" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {type === "money" ? (
          <>
            <div className="grid grid-cols-3 gap-2">
              {PRESETS.map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setAmount(val)}
                  className={`px-3 py-2 rounded font-mono text-xs tabular-nums border ${
                    Number(amount) === val
                      ? "bg-surface-card border-primary text-primary font-semibold"
                      : "bg-surface border-outline text-on-surface hover:border-primary"
                  }`}
                >
                  Rp {val / 1000}rb
                </button>
              ))}
            </div>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-xs font-semibold text-on-surface">
                Nominal Donasi (Rp)
              </span>
              <input
                type="number"
                min={1000}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full rounded bg-surface border border-outline px-3.5 py-2.5 font-mono text-sm text-on-surface tabular-nums"
              />
            </label>
            <div className="rounded-xl bg-surface-card border border-outline p-3.5 flex items-start gap-2.5">
              <Icon name="verified_user" className="text-primary text-xl shrink-0" />
              <p className="font-body text-sm text-on-surface-card">
                Pembayaran diproses aman melalui <strong>Midtrans Snap</strong> dan otomatis
                masuk ke dana terverifikasi setelah lunas.
              </p>
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded bg-primary hover:bg-primary-hover disabled:opacity-60 text-on-primary font-label text-sm font-semibold"
            >
              <Icon name="lock" className="text-lg" />
              <span>{submitting ? "Memproses..." : "Lanjut ke Midtrans Snap"}</span>
            </button>
          </>
        ) : (
          <>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-xs font-semibold text-on-surface">
                {type === "goods"
                  ? "Rincian Kontribusi Barang"
                  : type === "skill"
                  ? "Rincian Keahlian yang Ditawarkan"
                  : "Rincian Dukungan Tenaga Lapangan"}
              </span>
              <input
                type="text"
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Contoh: 20 buku cerita anak baru/layak baca"
                className="w-full rounded bg-surface border border-outline px-3.5 py-2.5 font-body text-sm text-on-surface"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-xs font-semibold text-on-surface">
                Estimasi Jadwal Penyerahan / Hadir
              </span>
              <input
                type="text"
                value={schedule}
                onChange={(e) => setSchedule(e.target.value)}
                placeholder="Contoh: Sabtu, 27 Des 2026 pukul 09.00 WIB"
                className="w-full rounded bg-surface border border-outline px-3.5 py-2.5 font-body text-sm text-on-surface"
              />
            </label>
            <div className="rounded-xl bg-warning p-3.5 flex items-start gap-2.5">
              <Icon name="schedule" className="text-on-warning text-xl shrink-0" />
              <p className="font-body text-sm text-on-warning">
                Kontribusi non-uang dicatat sebagai <strong>Komitmen (Pledged)</strong> hingga
                diverifikasi oleh Leader kampanye.
              </p>
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded bg-primary hover:bg-primary-hover disabled:opacity-60 text-on-primary font-label text-sm font-semibold"
            >
              <Icon name="handshake" className="text-lg" />
              <span>{submitting ? "Mengirim..." : "Ajukan Komitmen Kontribusi"}</span>
            </button>
          </>
        )}
      </form>

      {feedback && (
        <div
          className={`rounded-lg p-3 text-sm border ${
            feedback.type === "error"
              ? "bg-error-surface border-error text-on-error-surface"
              : "bg-surface-card border-primary text-primary"
          }`}
        >
          {feedback.text}
        </div>
      )}
    </section>
  );
}
