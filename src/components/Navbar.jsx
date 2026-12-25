"use client";

import {
  IconBrandMarkWhite,
  IconHeart,
  IconMenu,
  IconUser,
} from "@/components/Icons";

const TOP_LINKS = [
  { id: "catalog", label: "Kampanye" },
  { id: "memberships", label: "Keanggotaan" },
  { id: "qualification", label: "Jadi Leader", hideForAdmin: true },
  { id: "dashboard", label: "Dashboard", privilegedOnly: true },
];

export default function Navbar({
  user,
  activeTab,
  onSelectTab,
  onOpenDrawer,
  onFastDonate,
  onOpenAuth,
  pendingBadgeCount = 0,
}) {
  const role = user?.role || "guest";
  const isAdmin = role === "admin";
  const isPrivileged = role === "team_leader" || isAdmin;
  const visibleLinks = TOP_LINKS.filter((link) => {
    if (link.privilegedOnly && !isPrivileged) return false;
    if (link.hideForAdmin && isAdmin) return false;
    return true;
  });

  return (
    <header className="sticky top-0 z-40 border-b border-cream/15 bg-evergreen/95 text-surface backdrop-blur-md">
      <div className="flex h-16 items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenDrawer}
            aria-label="Buka menu navigasi"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-cream/20 text-cream transition hover:bg-cream/10 lg:hidden"
          >
            <IconMenu className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={() => onSelectTab("landing")}
            className="flex shrink-0 items-center gap-2.5 text-left"
          >
            <IconBrandMarkWhite className="h-8 w-8 shrink-0" />
            <span className="font-display text-lg font-bold tracking-tight text-surface">
              Aksi<span className="text-[#F4BB35]">Mudah</span>
            </span>
          </button>
        </div>

        <nav
          aria-label="Navigasi utama"
          className="hidden items-center gap-7 lg:flex flex flex-1"
        >
          {visibleLinks.map((link) => {
            const isActive = activeTab === link.id;
            const showBadge = link.id === "dashboard" && pendingBadgeCount > 0;
            return (
              <button
                key={link.id}
                type="button"
                onClick={() => onSelectTab(link.id)}
                className={`relative inline-flex items-center gap-1.5 whitespace-nowrap py-1 text-sm font-medium transition ${
                  isActive
                    ? "text-surface underline decoration-gold decoration-2 underline-offset-8"
                    : "text-cream/80 hover:text-surface"
                }`}
              >
                <span>{link.label}</span>
                {showBadge && (
                  <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-gold px-1.5 text-xs font-bold text-carbon tabular-num">
                    {pendingBadgeCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenAuth}
            className="hidden h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-3 text-sm font-medium text-cream/90 transition hover:bg-cream/10 hover:text-surface sm:inline-flex"
          >
            <span className="flex h-6 w-6 shrink-0 items-center justify-center overflow-hidden rounded-full bg-cream/15 text-xs font-bold text-cream">
              {role === "guest" ? (
                <IconUser className="h-3.5 w-3.5" />
              ) : user?.avatar_url ? (
                <img
                  src={user.avatar_url}
                  alt={user?.full_name || "Foto profil"}
                  className="h-full w-full object-cover"
                />
              ) : (
                user?.initials || "AK"
              )}
            </span>
            <span className="max-w-24 truncate">
              {role === "guest" ? "Masuk" : user?.full_name?.split(" ")[0]}
            </span>
          </button>

          <button
            type="button"
            onClick={onFastDonate}
            className="inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-full bg-surface px-4 text-sm font-bold text-evergreen transition hover:bg-cream"
          >
            <IconHeart className="h-4 w-4 shrink-0 text-evergreen" />
            <span>Donasi Cepat</span>
          </button>
        </div>
      </div>
    </header>
  );
}
