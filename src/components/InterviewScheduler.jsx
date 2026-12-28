"use client";

import { useState } from "react";

const MONTHS = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];
const HOURS = Array.from({ length: 15 }, (_, i) => i + 7);
const MINUTES = [0, 15, 30, 45];
const WIB_MS = 7 * 60 * 60 * 1000;
const pad = (n) => String(n).padStart(2, "0");

function toWibParts(iso) {
  if (!iso) return { day: "", month: "", year: "", hour: "", minute: "" };
  const d = new Date(new Date(iso).getTime() + WIB_MS);
  return {
    day: String(d.getUTCDate()),
    month: String(d.getUTCMonth() + 1),
    year: String(d.getUTCFullYear()),
    hour: String(d.getUTCHours()),
    minute: String(d.getUTCMinutes()),
  };
}

export default function InterviewScheduler({ value, onSave }) {
  const [parts, setParts] = useState(() => toWibParts(value));
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const thisYear = new Date().getFullYear();
  const dayCount =
    parts.month && parts.year
      ? new Date(Number(parts.year), Number(parts.month), 0).getDate()
      : 31;

  const fields = [
    ["day", "Tanggal", Array.from({ length: dayCount }, (_, i) => [i + 1, i + 1])],
    ["month", "Bulan", MONTHS.map((name, i) => [i + 1, name])],
    ["year", "Tahun", [thisYear, thisYear + 1].map((y) => [y, y])],
    ["hour", "Jam", HOURS.map((h) => [h, pad(h)])],
    ["minute", "Menit", MINUTES.map((m) => [m, pad(m)])],
  ];

  async function handleSave() {
    const { day, month, year, hour, minute } = parts;
    if ([day, month, year, hour, minute].includes("")) {
      setError("Lengkapi tanggal, bulan, tahun, jam, dan menit.");
      return;
    }
    const date = new Date(`${year}-${pad(month)}-${pad(day)}T${pad(hour)}:${pad(minute)}:00+07:00`);
    if (Number(day) > dayCount || Number.isNaN(date.getTime())) {
      setError("Tanggal tidak valid.");
      return;
    }
    if (date.getTime() <= Date.now()) {
      setError("Jadwal harus setelah waktu sekarang.");
      return;
    }
    setError("");
    setSaving(true);
    try {
      await onSave(date.toISOString());
    } finally {
      setSaving(false);
    }
  }

  return (
    <fieldset className="w-full space-y-2">
      <legend className="text-sm font-bold text-evergreen">Jadwal wawancara (WIB)</legend>
      <div className="flex flex-wrap gap-2">
        {fields.map(([key, label, options]) => (
          <div className="relative shrink-0">
            <select
              key={key}
              aria-label={label}
              value={parts[key]}
              onChange={(e) => setParts((prev) => ({ ...prev, [key]: e.target.value }))}
              className="h-12 w-44 appearance-none rounded-full border border-olive/35 bg-surface pl-5 pr-11 text-sm font-bold text-evergreen focus:border-evergreen focus:outline-none cursor-pointer"
              >
              <option value="">{label}</option>
              {options.map(([val, text]) => (
                <option key={val} value={val}>
                  {text}
                </option>
              ))}
            </select>
            <svg
                className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-evergreen"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2.5}
                >
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
              </svg>
           </div>
        ))}
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="h-10 rounded-full border-2 border-evergreen px-4 text-sm font-bold text-evergreen disabled:opacity-60"
        >
          {value ? "Ubah Jadwal" : "Simpan Jadwal"}
        </button>
      </div>
      {error && <p className="text-sm font-semibold text-red-700">{error}</p>}
    </fieldset>
  );
}
