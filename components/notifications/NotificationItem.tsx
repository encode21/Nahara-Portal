"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bell,
  CalendarDays,
  ClipboardList,
  Megaphone,
  TriangleAlert,
  type LucideIcon,
} from "lucide-react";
import type { PortalNotification } from "@/lib/notifications/types";
import { cn, timeAgo } from "@/lib/utils";
import { markNotificationRead } from "@/lib/notifications/api";
import { usePortalNotifications } from "@/lib/hooks/usePortalNotifications";
import { GempaShareButton } from "@/components/notifications/GempaShareButton";
import { BMKG_GEMPA_SOURCE_PAGE } from "@/lib/lingkungan/gempa-shared";

const CATEGORY_META: Record<
  string,
  { icon: LucideIcon; tone: string; iconTone: string }
> = {
  announcement: {
    icon: Megaphone,
    tone: "bg-sky-50 text-sky-700",
    iconTone: "bg-sky-100 text-sky-700",
  },
  event: {
    icon: CalendarDays,
    tone: "bg-violet-50 text-violet-700",
    iconTone: "bg-violet-100 text-violet-700",
  },
  report: {
    icon: ClipboardList,
    tone: "bg-emerald-50 text-emerald-700",
    iconTone: "bg-emerald-100 text-emerald-700",
  },
  emergency: {
    icon: TriangleAlert,
    tone: "bg-amber-50 text-amber-800",
    iconTone: "bg-amber-100 text-amber-800",
  },
  system: {
    icon: Bell,
    tone: "bg-slate-50 text-slate-700",
    iconTone: "bg-slate-100 text-slate-600",
  },
};

type Props = {
  item: PortalNotification;
  wargaId: string;
  onRead: (id: string) => void;
};

export function NotificationItem({ item, wargaId, onRead }: Props) {
  const router = useRouter();
  const { refreshUnread } = usePortalNotifications();
  const meta = CATEGORY_META[item.category] ?? CATEGORY_META.system;
  const Icon = meta.icon;
  const unread = !item.is_read;
  const isGempa =
    item.category === "emergency" &&
    (item.type === "earthquake_detected" || item.source_type === "bmkg_gempa");
  const sourceUrl =
    (typeof item.metadata?.source_url === "string"
      ? item.metadata.source_url
      : null) ?? BMKG_GEMPA_SOURCE_PAGE;

  async function open() {
    if (unread) {
      try {
        await markNotificationRead(wargaId, item.id);
        onRead(item.id);
        void refreshUnread();
      } catch {
        /* still navigate */
      }
    }
    router.push(item.target_url || "/notifikasi");
  }

  return (
    <li
      className={cn(
        "relative px-4 py-4 transition",
        unread
          ? "bg-[#fcfaf3]"
          : "bg-white"
      )}
    >
      <button
        type="button"
        onClick={() => void open()}
        className="flex w-full items-start gap-3 rounded-lg text-left transition hover:opacity-80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold-dark"
      >
        <span
          className={cn(
            "flex h-10 w-10 shrink-0 items-center justify-center rounded-full",
            meta.iconTone
          )}
        >
          <Icon className="h-6 w-6" strokeWidth={2} aria-hidden="true" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-start justify-between gap-2">
            <span
              className={cn(
                "text-sm text-ink",
                unread ? "font-semibold" : "font-medium"
              )}
            >
              {item.title}
            </span>
            {unread && (
              <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#9b752f]">
                <span className="sr-only">Belum dibaca</span>
              </span>
            )}
          </span>
          <span className="mt-1 line-clamp-2 text-[13px] leading-relaxed text-ink-soft">
            {item.message}
          </span>
          <span className="mt-2 block text-[11px] text-ink-soft">
            {timeAgo(item.created_at)}
          </span>
        </span>
      </button>
      {isGempa && (
        <div className="mt-2 flex justify-end pl-[3.25rem]">
          <GempaShareButton
            compact
            title={item.title}
            summary={item.message}
            detail={null}
            sourceUrl={sourceUrl}
          />
        </div>
      )}
    </li>
  );
}

export function NotificationEmptyState({ category }: { category?: string }) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-sand-200 bg-white px-6 py-12 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-sand-100 text-ink-faint">
        <Bell className="h-6 w-6" strokeWidth={2} aria-hidden="true" />
      </span>
      <h2 className="mt-4 font-display text-lg font-semibold text-ink">
        {category ? `Belum ada notifikasi ${category.toLowerCase()}` : "Belum ada notifikasi"}
      </h2>
      <p className="mt-1.5 max-w-sm text-sm text-ink-soft">
        Kabar terbaru untuk rumah Anda akan muncul di sini.
      </p>
      <Link href="/pengumuman" className="btn-secondary mt-6">
        Lihat Pengumuman
      </Link>
    </div>
  );
}
