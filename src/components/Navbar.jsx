"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "./Icon";
import { useAuth } from "@/context/AuthContext";

export function Navbar({ variant = "public" }) {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  const isLeader = variant === "leader";

  return (
    <header
      className={`sticky top-0 z-30 border-b border-outline ${
        isLeader ? "bg-surface-elevated" : "bg-surface"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded bg-primary text-on-primary flex items-center justify-center">
              <Icon name="volunteer_activism" className="text-lg" />
            </span>
            <span className="font-headline text-lg font-semibold text-on-surface">
              AksiMudah
            </span>
          </Link>
          {isLeader && (
            <span className="px-2.5 py-1 rounded-full bg-surface-card border border-outline font-label text-xs font-semibold text-on-surface-card">
              Team Leader
            </span>
          )}
        </div>

        {!isLeader && (
          <nav className="hidden md:flex items-center gap-6" aria-label="Navigasi utama">
            <Link
              href="/campaigns"
              className={`font-label text-sm font-semibold py-1 transition-colors ${
                pathname?.startsWith("/campaigns")
                  ? "text-primary border-b-2 border-primary"
                  : "text-on-surface-secondary hover:text-primary"
              }`}
            >
              Jelajahi Kampanye
            </Link>
            <Link
              href="/#cara-kerja"
              className="font-label text-sm font-semibold text-on-surface-secondary hover:text-primary transition-colors"
            >
              Cara Kerja
            </Link>
            <Link
              href="/qualifications"
              className={`font-label text-sm font-semibold py-1 transition-colors ${
                pathname?.startsWith("/qualifications")
                  ? "text-primary border-b-2 border-primary"
                  : "text-on-surface-secondary hover:text-primary"
              }`}
            >
              Kualifikasi Leader
            </Link>
          </nav>
        )}

        <div className="flex items-center gap-2.5">
          {isLeader ? (
            <Link
              href="/campaigns/1"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-surface border border-outline hover:bg-surface-card text-on-surface font-label text-sm font-semibold"
            >
              <Icon name="visibility" className="text-sm" />
              <span>Lihat Halaman Publik</span>
            </Link>
          ) : (
            <>
              <Link
                href="/dashboard/leader"
                className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded bg-surface-elevated border border-outline hover:bg-surface-card text-on-surface font-label text-sm font-semibold"
              >
                <Icon name="space_dashboard" className="text-sm" />
                <span>Dashboard Leader</span>
              </Link>
              {user ? (
                <button
                  type="button"
                  onClick={logout}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-primary hover:bg-primary-hover text-on-primary font-label text-sm font-semibold"
                >
                  <span>Keluar ({user.role})</span>
                </button>
              ) : (
                <Link
                  href="/auth/login"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-primary hover:bg-primary-hover text-on-primary font-label text-sm font-semibold"
                >
                  <span>Masuk</span>
                </Link>
              )}
            </>
          )}
        </div>
      </div>
    </header>
  );
}
