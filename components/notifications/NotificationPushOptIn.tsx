"use client";

import { useEffect, useState } from "react";
import { Bell } from "lucide-react";
import { useWargaIdentity } from "@/lib/hooks/useWargaIdentity";
import {
  canUseWebPush,
  dismissPortalPushPrompt,
  isPortalPushDismissed,
  upsertPortalPushSubscription,
} from "@/lib/notifications/push";

/**
 * Soft opt-in for Web Push — only after household identity is set.
 * Never prompts the browser permission until the user taps Aktifkan.
 */
export function NotificationPushOptIn() {
  const { identity, ready } = useWargaIdentity();
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!ready || !identity) {
      setVisible(false);
      return;
    }
    if (!canUseWebPush()) {
      setVisible(false);
      return;
    }
    if (Notification.permission === "granted") {
      // Keep subscription bound silently
      void upsertPortalPushSubscription(identity.wargaId);
      setVisible(false);
      return;
    }
    if (Notification.permission === "denied") {
      setVisible(false);
      return;
    }
    if (isPortalPushDismissed()) {
      setVisible(false);
      return;
    }
    setVisible(true);
  }, [ready, identity]);

  if (!visible || !identity) return null;

  async function enable() {
    setBusy(true);
    setMsg(null);
    const result = await upsertPortalPushSubscription(identity!.wargaId);
    setBusy(false);
    if (result === "ok") {
      dismissPortalPushPrompt();
      setVisible(false);
      return;
    }
    if (result === "denied") {
      dismissPortalPushPrompt();
      setVisible(false);
      return;
    }
    if (result === "vapid_missing") {
      setMsg("Konfigurasi push belum siap. Inbox tetap berfungsi.");
      return;
    }
    setMsg("Gagal mengaktifkan. Coba lagi nanti.");
  }

  return (
    <section aria-label="Notifikasi perangkat" className="rounded-2xl border border-[#d8e2d6] bg-[#edf3e9] p-4">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/80 text-[#31523f]">
          <Bell className="h-6 w-6" strokeWidth={2} aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-ink">Kabar penting, langsung ke Anda</p>
          <p className="mt-1 text-xs leading-relaxed text-ink-soft">
            Aktifkan notifikasi di perangkat ini.
          </p>
          {msg && <p role="status" className="mt-1.5 text-xs text-amber-800">{msg}</p>}
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[#244936] px-4 text-xs font-semibold text-white transition hover:bg-[#173826] disabled:opacity-50"
              disabled={busy}
              onClick={() => void enable()}
            >
              {busy ? "Mengaktifkan…" : "Aktifkan"}
            </button>
            <button
              type="button"
              className="inline-flex min-h-11 items-center justify-center rounded-xl px-3 text-xs font-medium text-ink-soft transition hover:bg-white/60 disabled:opacity-50"
              disabled={busy}
              onClick={() => {
                dismissPortalPushPrompt();
                setVisible(false);
              }}
            >
              Nanti saja
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
