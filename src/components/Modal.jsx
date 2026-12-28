"use client";

import { useEffect, useRef } from "react";

export default function Modal({ title, onClose, children }) {
  const panelRef = useRef(null);
  const closeRef = useRef(onClose);

  useEffect(() => {
    closeRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const previous = document.activeElement;
    panelRef.current?.focus();
    const onKeyDown = (e) => {
      if (e.key === "Escape") closeRef.current();
    };
    window.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
      previous?.focus?.();
    };
  }, []);

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <button
        type="button"
        aria-label="Tutup dialog"
        tabIndex={-1}
        onClick={onClose}
        className="absolute inset-0 bg-carbon/60"
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        className="relative max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-3xl bg-surface p-6 text-left shadow-2xl focus:outline-none"
      >
        <h3 className="text-xl font-bold text-evergreen">{title}</h3>
        <div className="mt-3 space-y-4">{children}</div>
      </div>
    </div>
  );
}
