"use client";

import { useEffect } from "react";
import {
  IconAward,
  IconBrandMarkWhite,
  IconChevronRight,
  IconClose,
  IconCompass,
  IconGrid,
  IconHeart,
  IconUser,
  IconUsers,
} from "../../src/components/Icons";

const NAV_ITEMS = [
  {
    id: "catalog",
    label: "Kampanye",
    icon: IconCompass,
    roles: ["guest", "user", "team_leader", "admin"],
  },
  {
    id: "memberships",
    label: "Keanggotaan Saya",
    icon: IconUsers,
    roles: ["user", "team_leader", "admin"],
  },
  {
    id: "qualification",
    label: "Jadi Leader",
    icon: IconAward,
    roles: ["user", "team_leader", "admin"],
  },
  {
    id: "dashboard",
    label: "Dashboard",
    icon: IconGrid,
    roles: ["team_leader", "admin"],
  },
  {
    id: "profile",
    label: "Akun & Profil",
    icon: IconUser,
    roles: ["guest", "user", "team_leader", "admin"],
  },
];

export default function SidebarDrawer({
  open,
  onClose,
  user,
  activeTab,
  onSelectTab,
  onFastDonate,
  badges = {},
}) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;
  const role = user?.role || "guest";
  const visibleItems = NAV_ITEMS.filter((item) => item.roles.includes(role));

  return (
    <div
      className="fixed inset-0 z-50 flex md:hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Menu navigasi"
    >
      <button
        type="button"
        aria-label="Tutup menu navigasi"
        onClick={onClose}
        className="fixed inset-0 bg-carbon/60 backdrop-blur-[2px]"
      />

      <aside className="relative z-10 flex h-full w-80 max-w-[88vw] flex-col justify-between overflow-y-auto rounded-r-3xl border-r border-cream/20 bg-evergreen p-6 text-surface shadow-2xl">
        <div className="space-y-6">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <IconBrandMarkWhite className="h-8 w-8 shrink-0" />
              <p className="text-lg font-extrabold text-surface">AksiMudah</p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup menu"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-cream/20 text-cream transition hover:bg-cream/10"
            >
              <IconClose className="h-5 w-5" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              onClose();
              onFastDonate();
            }}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-gold px-4 text-base font-bold text-carbon transition hover:bg-gold-hover"
          >
            <IconHeart className="h-5 w-5" />
            <span>Donasi Cepat</span>
          </button>

          <nav className="space-y-2" aria-label="Menu utama">
            {visibleItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              const count = badges[item.id] || 0;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelectTab(item.id);
                    onClose();
                  }}
                  className={`flex w-full items-center justify-between gap-2 rounded-2xl p-4 text-left transition ${
                    active
                      ? "bg-cream font-bold text-evergreen shadow-sm"
                      : "text-cream/90 hover:bg-cream/10"
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <Icon className="h-5 w-5 shrink-0" />
                    <span className="text-base font-semibold">{item.label}</span>
                  </div>
                  {count > 0 ? (
                    <span
                      className={`inline-flex h-6 min-w-6 items-center justify-center rounded-full px-2 text-xs font-bold tabular-num ${
                        active ? "bg-evergreen text-cream" : "bg-gold text-carbon"
                      }`}
                    >
                      {count}
                    </span>
                  ) : (
                    <IconChevronRight className="h-4 w-4 shrink-0 opacity-60" />
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="mt-6 rounded-2xl border border-cream/20 bg-evergreen-deep p-4">
          <div className="flex items-center gap-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-cream text-sm font-extrabold text-evergreen">
              {user?.avatar_url ? (
                <img
                  src={user.avatar_url}
                  alt={user?.full_name || "Foto profil"}
                  className="h-full w-full object-cover"
                />
              ) : (
                user?.initials || "TP"
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold text-surface">
                {user?.full_name || "Tamu Publik"}
              </p>
              <p className="truncate text-xs text-cream/75">
                {user?.email || "Belum masuk"}
              </p>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
