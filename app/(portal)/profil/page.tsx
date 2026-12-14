"use client";

import Link from "next/link";
import { Bell, BookOpen, ChevronRight, House, LogOut, ShieldCheck } from "lucide-react";
import { useWargaIdentity } from "@/lib/hooks/useWargaIdentity";
import { useAuth } from "@/lib/hooks/useAuth";
import { buildOpsUrl } from "@/lib/host";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

export default function ProfilPage() {
  const { identity, ready, change } = useWargaIdentity();
  const { user, isAdmin, isSecurity, loading } = useAuth();
  const router = useRouter();
  const opsLogin = buildOpsUrl("/login");

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.refresh();
  }

  return (
    <div className="mx-auto max-w-2xl space-y-5 sm:space-y-6">
      <header>
        <h1 className="font-display text-2xl font-bold text-ink sm:text-3xl">Profil</h1>
        <p className="mt-2 text-sm text-ink-soft">Rumah Anda, bagian dari Nahara.</p>
      </header>

      <section aria-label="Identitas warga" className="overflow-hidden rounded-2xl border border-[#244534] bg-[#173b2c] p-5 text-white sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 text-sm text-[#e6cca0]">
            <House className="h-6 w-6" strokeWidth={2} aria-hidden="true" />
            Rumah saya
          </span>
          {ready && identity && <span className="rounded-lg border border-white/20 px-2.5 py-1.5 text-xs font-medium text-white/90">{identity.blok}</span>}
        </div>

        {!ready ? (
          <div role="status" aria-label="Memuat identitas" className="my-6 h-16 animate-pulse rounded-xl bg-white/10" />
        ) : (
          <div className="my-6">
            <h2 className="break-words font-display text-2xl font-semibold leading-snug tracking-tight">{identity ? identity.nama : "Pilih rumah Anda"}</h2>
            <p className="mt-2 text-xs leading-relaxed text-white/70">
              {identity ? "Identitas rumah di perangkat ini." : "Sesuaikan notifikasi dan layanan dengan rumah Anda."}
            </p>
          </div>
        )}

        <button
          type="button"
          onClick={change}
          disabled={!ready}
          className="flex min-h-11 w-full items-center justify-between gap-3 rounded-xl border border-white/25 bg-white/10 px-4 py-3 text-sm font-medium text-white transition hover:bg-white/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:opacity-50"
        >
          {identity ? "Ganti identitas" : "Pilih rumah saya"}
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </section>

      <nav aria-label="Akses warga" className="divide-y divide-sand-200 overflow-hidden rounded-2xl border border-sand-200 bg-white">
        <Link href="/notifikasi" className="flex min-h-20 items-center gap-4 px-5 py-4 transition hover:bg-sand-50">
          <Bell className="h-6 w-6 shrink-0 text-gold-dark" strokeWidth={2} aria-hidden="true" />
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-semibold text-ink">Notifikasi</span>
            <span className="mt-1 block text-xs text-ink-soft">Kabar terbaru untuk rumah Anda</span>
          </span>
          <ChevronRight className="h-4 w-4 shrink-0 text-ink-faint" aria-hidden="true" />
        </Link>
        <Link href="/panduan" className="flex min-h-20 items-center gap-4 px-5 py-4 transition hover:bg-sand-50">
          <BookOpen className="h-6 w-6 shrink-0 text-gold-dark" strokeWidth={2} aria-hidden="true" />
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-semibold text-ink">Panduan penggunaan</span>
            <span className="mt-1 block text-xs text-ink-soft">Bantuan menggunakan portal</span>
          </span>
          <ChevronRight className="h-4 w-4 shrink-0 text-ink-faint" aria-hidden="true" />
        </Link>
      </nav>

      <section aria-label="Akun pengurus dan security" className="rounded-2xl border border-sand-200 bg-white">
        {loading ? (
          <div role="status" aria-label="Memuat akun" className="m-5 h-12 animate-pulse rounded-xl bg-sand-100" />
        ) : user ? (
          <div className="p-5">
            <div className="flex items-start gap-3">
              <ShieldCheck className="h-6 w-6 shrink-0 text-gold-dark" aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <h2 className="text-sm font-semibold text-ink">Akun pengurus / security</h2>
                <p className="mt-3 break-words text-sm font-medium text-ink">{user.user_metadata?.full_name ?? user.email?.split("@")[0]}</p>
                <p className="mt-1 break-all text-xs text-ink-soft">{user.email}</p>
                {(isAdmin || isSecurity) && <p className="mt-2 text-xs font-medium text-gold-dark">{isAdmin ? "Admin" : "Security"}</p>}
              </div>
            </div>
            <button type="button" onClick={handleLogout} className="btn-danger mt-5 min-h-11 w-full gap-2">
              <LogOut className="h-4 w-4" aria-hidden="true" /> Keluar
            </button>
          </div>
        ) : (
          <a href={opsLogin} className="flex min-h-20 items-center gap-4 rounded-2xl px-5 py-4 transition hover:bg-sand-50">
            <ShieldCheck className="h-6 w-6 shrink-0 text-ink-soft" aria-hidden="true" />
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold text-ink">Masuk pengurus</span>
              <span className="mt-1 block text-xs text-ink-soft">Akses pengurus & security</span>
            </span>
            <ChevronRight className="h-4 w-4 shrink-0 text-ink-faint" aria-hidden="true" />
          </a>
        )}
      </section>
      {!loading && !user && <p className="text-center text-xs leading-relaxed text-ink-soft">Portal warga dapat digunakan tanpa login.</p>}
    </div>
  );
}
