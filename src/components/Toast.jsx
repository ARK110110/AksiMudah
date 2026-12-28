"use client";

import { useEffect, useState } from "react";
import { IconClose, IconShieldCheck } from "./Icons";

const VISIBLE_MS = 5000;
const SLIDE_MS = 300;

export default function Toast({ message, onDone }) {
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setLeaving(true), VISIBLE_MS);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!leaving) return;
    const timer = setTimeout(onDone, SLIDE_MS);
    return () => clearTimeout(timer);
  }, [leaving, onDone]);

  return (
    <div
      role="status"
      className={`fixed bottom-5 right-5 z-50 flex max-w-[calc(100vw-2.5rem)] items-start justify-between gap-4 rounded-2xl border border-evergreen/25 bg-surface px-5 py-4 text-sm text-evergreen shadow-xl transition-transform duration-300 motion-reduce:transition-none sm:max-w-md ${
        leaving ? "translate-x-[calc(100%+2rem)]" : "translate-x-0"
      }`}
    >
      <div className="flex items-start gap-2.5">
        <IconShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-gold" />
        <span className="font-medium">{message}</span>
      </div>
      <button
        type="button"
        onClick={() => setLeaving(true)}
        aria-label="Tutup notifikasi"
        className="rounded-lg p-1 text-evergreen hover:bg-cream"
      >
        <IconClose className="h-4 w-4" />
      </button>
    </div>
  );
}
