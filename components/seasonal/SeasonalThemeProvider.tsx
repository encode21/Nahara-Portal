"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { isMalamPuncakStagePath } from "@/lib/agustusan/malam-puncak-path";
import { type AppSurface } from "@/lib/host";
import { THEME_COLOR } from "@/lib/constants/brand";
import { isYearEndActive, nextSeasonalBoundary, YEAR_END_THEME } from "@/lib/seasonal";

const SeasonalContext = createContext({
  surface: "portal" as AppSurface,
  active: false,
});

export const useSeasonalTheme = () => useContext(SeasonalContext);

export function SeasonalThemeProvider({ initialActive, surface, children }: {
  initialActive: boolean;
  surface: AppSurface;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const [inSeason, setInSeason] = useState(initialActive);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [visible, setVisible] = useState(true);
  const active = inSeason && !isMalamPuncakStagePath(pathname);

  useEffect(() => {
    const themeColor = active ? YEAR_END_THEME.themeColor : THEME_COLOR;
    document.querySelector('meta[name="theme-color"]')?.setAttribute(
      "content", themeColor,
    );
    // iOS also samples the page background for installed PWA status bars.
    document.documentElement.style.backgroundColor = themeColor;
    document.body.style.backgroundColor = themeColor;
  }, [active, pathname]);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const refresh = () => {
      clearTimeout(timer);
      const now = Date.now();
      setInSeason(isYearEndActive(now));
      setVisible(!document.hidden);
      const boundary = nextSeasonalBoundary(now);
      if (boundary) timer = setTimeout(refresh, Math.min(boundary - now, 2_147_483_647));
    };
    refresh();
    document.addEventListener("visibilitychange", refresh);
    window.addEventListener("pageshow", refresh);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", refresh);
      window.removeEventListener("pageshow", refresh);
    };
  }, []);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncPreference = () => setReducedMotion(preference.matches);
    syncPreference();
    preference.addEventListener("change", syncPreference);
    return () => preference.removeEventListener("change", syncPreference);
  }, []);

  return (
    <SeasonalContext.Provider value={{ surface, active }}>
      <div className="seasonal-root" data-seasonal={active} data-seasonal-surface={surface}
        data-seasonal-motion={reducedMotion || !visible ? "paused" : "running"}>
        {children}
      </div>
    </SeasonalContext.Provider>
  );
}
