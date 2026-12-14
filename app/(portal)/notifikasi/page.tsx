"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { CheckCheck, House } from "lucide-react";
import { useWargaIdentity } from "@/lib/hooks/useWargaIdentity";
import { usePortalNotifications } from "@/lib/hooks/usePortalNotifications";
import {
  fetchPortalNotifications,
  markAllNotificationsRead,
  NOTIFICATION_PAGE_SIZE,
} from "@/lib/notifications/api";
import type {
  NotificationCategory,
  NotificationFilter,
  PortalNotification,
} from "@/lib/notifications/types";
import {
  NotificationEmptyState,
  NotificationItem,
} from "@/components/notifications/NotificationItem";
import { NotificationPushOptIn } from "@/components/notifications/NotificationPushOptIn";
import { Select } from "@/components/ui/Select";
import { LoadingSpinner } from "@/components/ui/Loading";

const FILTERS: { id: NotificationFilter; label: string }[] = [
  { id: "all", label: "Semua notifikasi" },
  { id: "announcement", label: "Pengumuman" },
  { id: "event", label: "Kegiatan" },
  { id: "report", label: "Pengaduan" },
  { id: "emergency", label: "Darurat" },
];

function dayKey(iso: string): string {
  const d = new Date(iso);
  const now = new Date();
  const startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startThat = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const diffDays = Math.round(
    (startToday.getTime() - startThat.getTime()) / 86400000
  );
  if (diffDays === 0) return "Hari ini";
  if (diffDays === 1) return "Kemarin";
  return startThat.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default function NotifikasiPage() {
  const { identity, ready, change } = useWargaIdentity();
  const { unreadCount, refreshUnread, setUnreadCount } = usePortalNotifications();
  const wargaId = identity?.wargaId ?? null;

  const [filter, setFilter] = useState<NotificationFilter>("all");
  const [items, setItems] = useState<PortalNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [markingAll, setMarkingAll] = useState(false);

  const categoryParam =
    filter === "all" ? null : (filter as NotificationCategory);

  const loadMore = useCallback(async () => {
    if (!wargaId || items.length === 0) return;
    setLoadingMore(true);
    try {
      const before = items[items.length - 1]!.created_at;
      const rows = await fetchPortalNotifications(wargaId, {
        category: categoryParam,
        before,
        limit: NOTIFICATION_PAGE_SIZE,
      });
      setItems((prev) => [...prev, ...rows]);
      setHasMore(rows.length >= NOTIFICATION_PAGE_SIZE);
    } catch {
      setError("Gagal memuat notifikasi.");
    } finally {
      setLoadingMore(false);
    }
  }, [wargaId, categoryParam, items]);

  // Identity / filter change: hard reset inbox (no stale previous household)
  useEffect(() => {
    if (!ready) return;
    setItems([]);
    setHasMore(false);
    if (!wargaId) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const rows = await fetchPortalNotifications(wargaId, {
          category: categoryParam,
          limit: NOTIFICATION_PAGE_SIZE,
        });
        if (cancelled) return;
        setItems(rows);
        setHasMore(rows.length >= NOTIFICATION_PAGE_SIZE);
      } catch {
        if (!cancelled) setError("Gagal memuat notifikasi.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [ready, wargaId, categoryParam]);

  const groups = useMemo(() => {
    const map = new Map<string, PortalNotification[]>();
    for (const item of items) {
      const key = dayKey(item.created_at);
      const list = map.get(key) ?? [];
      list.push(item);
      map.set(key, list);
    }
    return Array.from(map.entries());
  }, [items]);

  const unreadInList = items.some((i) => !i.is_read);

  async function handleMarkAll() {
    if (!wargaId) return;
    setMarkingAll(true);
    try {
      await markAllNotificationsRead(wargaId);
      setItems((prev) =>
        prev.map((n) => ({
          ...n,
          is_read: true,
          read_at: n.read_at ?? new Date().toISOString(),
        }))
      );
      setUnreadCount(0);
      void refreshUnread();
    } catch {
      setError("Gagal menandai semua dibaca.");
    } finally {
      setMarkingAll(false);
    }
  }

  if (!ready) {
    return (
      <div className="flex justify-center py-16">
        <LoadingSpinner className="h-8 w-8" />
      </div>
    );
  }

  if (!wargaId || !identity) {
    return (
      <div className="mx-auto max-w-2xl space-y-6">
        <header>
          <h1 className="font-display text-2xl font-bold text-ink">Notifikasi</h1>
          <p className="mt-1 text-sm text-ink-soft">
            Informasi terbaru untuk rumah Anda.
          </p>
        </header>
        <div className="rounded-2xl border border-sand-200 bg-white px-6 py-10 text-center">
          <House className="mx-auto h-8 w-8 text-gold-dark" aria-hidden="true" />
          <h2 className="mt-4 font-display text-lg font-semibold text-ink">Kabar untuk rumah Anda</h2>
          <p className="mt-2 text-sm leading-relaxed text-ink-soft">
            Pilih rumah untuk melihat pengumuman dan kabar yang sesuai.
          </p>
          <button type="button" className="btn-primary mt-4" onClick={change}>
            Pilih rumah saya
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-5 sm:space-y-6">
      <header>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <h1 className="font-display text-2xl font-bold text-ink sm:text-3xl">Notifikasi</h1>
          {unreadCount > 0 && (
            <span className="rounded-full bg-[#e6ecdf] px-2.5 py-1 text-[11px] font-semibold text-[#35513d]">{unreadCount} belum dibaca</span>
          )}
        </div>
        <p className="mt-2 text-sm text-ink-soft">Kabar untuk rumah {identity.blok}.</p>
      </header>

      <NotificationPushOptIn />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <Select value={filter} onValueChange={(value) => setFilter(value as NotificationFilter)} aria-label="Jenis notifikasi" className="w-auto">
          {FILTERS.map((option) => <option key={option.id} value={option.id}>{option.label}</option>)}
        </Select>
        {unreadInList && (
          <button
            type="button"
            aria-label="Tandai semua notifikasi dibaca"
            title="Tandai semua notifikasi dibaca"
            className="inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-lg px-2 text-xs font-medium text-gold-dark hover:underline disabled:opacity-50"
            disabled={markingAll}
            onClick={() => void handleMarkAll()}
          >
            <CheckCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="sr-only min-[360px]:not-sr-only">{markingAll ? "Menandai…" : "Tandai dibaca"}</span>
          </button>
        )}
      </div>

      {error && (
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div role="status" aria-label="Memuat notifikasi" className="flex justify-center py-16">
          <LoadingSpinner className="h-8 w-8" />
        </div>
      ) : items.length === 0 ? (
        <NotificationEmptyState category={filter === "all" ? undefined : FILTERS.find((f) => f.id === filter)?.label} />
      ) : (
        <div className="space-y-6">
          {groups.map(([label, rows]) => (
            <section key={label}>
              <h2 className="mb-3 text-xs font-medium text-ink-soft">
                {label}
              </h2>
              <ul className="divide-y divide-sand-200 overflow-hidden rounded-2xl border border-sand-200 bg-white">
                {rows.map((item) => (
                  <NotificationItem
                    key={item.id}
                    item={item}
                    wargaId={wargaId}
                    onRead={(id) =>
                      setItems((prev) =>
                        prev.map((n) =>
                          n.id === id
                            ? {
                                ...n,
                                is_read: true,
                                read_at: new Date().toISOString(),
                              }
                            : n
                        )
                      )
                    }
                  />
                ))}
              </ul>
            </section>
          ))}

          {hasMore && (
            <div className="flex justify-center pt-2">
              <button
                type="button"
                className="btn-secondary"
                disabled={loadingMore}
                onClick={() => void loadMore()}
              >
                {loadingMore ? "Memuat…" : "Muat lebih banyak"}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
