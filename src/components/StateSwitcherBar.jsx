"use client";

const STATES = [
  { id: "normal", label: "Normal" },
  { id: "skeleton", label: "Skeleton Loading" },
  { id: "empty", label: "Empty State" },
  { id: "error", label: "Error / Retry" },
  { id: "forbidden", label: "403 Terkunci" },
];

export function StateSwitcherBar({ uiState, onChange }) {
  return (
    <div className="bg-surface-card border-b border-outline px-4 sm:px-6 py-2">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
        <span className="font-label text-xs font-semibold text-on-surface-secondary">
          Pratinjau Status UI:
        </span>
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Pilih status tampilan">
          {STATES.map((st) => {
            const active = uiState === st.id;
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => onChange(st.id)}
                className={`px-3 py-1 rounded-full font-label text-xs font-semibold transition-colors ${
                  active
                    ? "bg-primary text-on-primary"
                    : "bg-surface-elevated border border-outline text-on-surface-secondary hover:bg-surface"
                }`}
              >
                {st.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
