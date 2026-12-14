"use client";

import Link from "next/link";
import { type CSSProperties } from "react";
import { usePathname } from "next/navigation";
import { PORTAL_PRIMARY_TABS } from "@/lib/constants/portal-tabs";
import { cn } from "@/lib/utils";
import { useAppSurface } from "@/lib/hooks/useAppSurface";
import { usePortalNotifications } from "@/lib/hooks/usePortalNotifications";
import { isMalamPuncakStagePath } from "@/lib/agustusan/malam-puncak-path";
import { SeasonalNavSnow } from "@/components/seasonal/SeasonalDecorations";
import { useSeasonalTheme } from "@/components/seasonal/SeasonalThemeProvider";

/**
 * Bottom tab bar for the resident portal on mobile (app-like navigation).
 */
export function MobileNav() {
  const pathname = usePathname();
  const surface = useAppSurface();
  const { unreadCount } = usePortalNotifications();
  const { active: seasonalActive } = useSeasonalTheme();

  if (surface !== "portal") return null;
  if (isMalamPuncakStagePath(pathname)) return null;
  if (pathname.startsWith("/darurat")) return null;

  const activeIndex = PORTAL_PRIMARY_TABS.findIndex((tab) => tab.match(pathname));

  return (
    <>
    <div className="seasonal-nav-fade" aria-hidden="true" data-seasonal-decoration />
    <nav
      className="seasonal-mobile-nav fixed inset-x-0 bottom-0 z-50 border-t border-sand-200 bg-white/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_24px_rgba(28,25,23,0.06)] backdrop-blur md:hidden"
      aria-label="Navigasi utama"
      data-active-index={activeIndex}
      style={{ "--active-tab": activeIndex } as CSSProperties}
    >
      <SeasonalNavSnow />
      <span className="seasonal-nav-lens" aria-hidden="true" data-seasonal-decoration />
      <div className="seasonal-nav-items mx-auto flex max-w-lg items-stretch justify-around px-1 pt-1">
        {PORTAL_PRIMARY_TABS.map((tab) => {
          const active = tab.match(pathname);
          const Icon = tab.icon;
          const showBadge = tab.href === "/notifikasi" && unreadCount > 0;
          return (
            <Link
              key={tab.href}
              href={tab.href}
              data-active={active}
              aria-current={active ? "page" : undefined}
              aria-label={showBadge ? `${tab.label}, ${unreadCount} belum dibaca` : tab.label}
              className={cn(
                "flex min-w-0 flex-1 flex-col items-center gap-0.5 rounded-xl px-1 py-2 text-[10px] font-medium transition-colors",
                active ? "text-gold-dark" : "text-ink-faint hover:text-ink-soft",
              )}
            >
              <span
                className={cn(
                  "relative flex h-8 w-8 items-center justify-center rounded-xl transition-colors",
                  active ? "bg-gold/15 text-gold-dark" : "bg-transparent",
                )}
              >
                <Icon className="h-6 w-6 shrink-0" size={24} strokeWidth={2} aria-hidden="true" />
                {showBadge && (
                  <span aria-hidden="true" className="absolute -right-3 -top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#79591f] px-1 text-[10px] font-semibold leading-none text-white ring-2 ring-white/80">
                    {unreadCount > 9 ? "9+" : unreadCount}
                  </span>
                )}
              </span>
              <span className={cn("truncate", seasonalActive && "sr-only")}>{tab.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
    </>
  );
}
