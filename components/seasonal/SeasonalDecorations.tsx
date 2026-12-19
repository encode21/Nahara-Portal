"use client";

import Image from "next/image";
import { MailOpen, Snowflake } from "lucide-react";
import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { YEAR_END_THEME } from "@/lib/seasonal";
import { openSeasonalEcard } from "./SeasonalEcardModal";
import { useSeasonalTheme } from "./SeasonalThemeProvider";

export function SeasonalMotionArea({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  return <div ref={ref} className={className} data-seasonal-visible={visible}>{children}</div>;
}

// Fixed positions keep the first server/client render identical.
export function SeasonalSnow({ compact = false, settling = false }: { compact?: boolean; settling?: boolean }) {
  return (
    <div className={`seasonal-snow${compact ? " seasonal-snow--compact" : ""}`} aria-hidden="true" data-seasonal-decoration>
      {Array.from({ length: settling ? 28 : compact ? 8 : 26 }, (_, i) => (
        <i key={i} className={`seasonal-flake${!settling && i % 5 === 0 ? " seasonal-flake--gold" : ""}${settling && i % 8 === 3 ? " seasonal-flake--crystal" : ""}`}
          style={{ "--x": `${(i * 37 + 9) % 100}%`, "--size": `${i % 3 + 2}px`,
            "--delay": `${-(i * 1.7)}s`, "--duration": `${settling ? 3.4 + (i % 5) * .65 : 9 + i % 7}s`,
            "--drift": `${(i % 2 ? 1 : -1) * (settling ? 4 : 10 + i % 20)}px` } as CSSProperties}>
          {settling && i % 8 === 3 && <Snowflake size={7} strokeWidth={1} />}
        </i>
      ))}
    </div>
  );
}

export function SeasonalHeader() {
  const { active } = useSeasonalTheme();
  if (!active) return null;
  return (
    <SeasonalMotionArea className="seasonal-header-backdrop">
      <div aria-hidden="true" data-seasonal-decoration>
        <Image src="/assets/seasonal/christmas-header.webp" alt="" fill sizes="100vw" priority />
        <SeasonalSnow compact settling />
      </div>
    </SeasonalMotionArea>
  );
}

export function SeasonalWelcome({ children }: { children: ReactNode }) {
  const { active } = useSeasonalTheme();
  if (!active) return <>{children}</>;
  return (
    <SeasonalMotionArea className="seasonal-welcome">
      <div className="seasonal-welcome-identity">{children}</div>
      <div className="seasonal-welcome-message">
        <p className="seasonal-serif">Selamat Natal 2026<br /><span>& Tahun Baru 2027</span></p>
        <p>Damai dan kehangatan untuk setiap rumah.</p>
        <button
          type="button"
          onClick={openSeasonalEcard}
          className="seasonal-ecard-trigger"
        >
          <MailOpen size={14} aria-hidden="true" />
          <span>Buka & Bagikan E-Card</span>
        </button>
      </div>
      <div className="seasonal-welcome-garland" aria-hidden="true" data-seasonal-decoration>
        <Image src="/assets/seasonal/christmas-garland.webp" alt="" fill sizes="(max-width: 640px) 200px, 380px" />
      </div>
      <SeasonalSnow compact />
    </SeasonalMotionArea>
  );
}

export function SeasonalFooter() {
  const { active } = useSeasonalTheme();
  if (!active) return null;
  return (
    <div className="seasonal-footer-message" data-seasonal-decoration>
      <Snowflake size={17} aria-hidden="true" />
      <p className="seasonal-serif">{YEAR_END_THEME.greeting}</p>
    </div>
  );
}

export function SeasonalLoginGreeting() {
  const { active } = useSeasonalTheme();
  if (!active) return null;
  return (
    <SeasonalMotionArea className="seasonal-login-greeting" >
      <div className="seasonal-login-garland" aria-hidden="true" data-seasonal-decoration>
        <Image src="/assets/seasonal/christmas-garland.webp" alt="" fill sizes="480px" priority />
      </div>
      <p className="seasonal-serif">Selamat Natal 2026<br /><span>& Tahun Baru 2027</span></p>
      <SeasonalSnow compact />
    </SeasonalMotionArea>
  );
}

export function SeasonalNavSnow() {
  const { active } = useSeasonalTheme();
  const id = useId().replace(/:/g, "");
  if (!active) return null;
  return (
    <SeasonalMotionArea className="seasonal-nav-snow">
      <div aria-hidden="true" data-seasonal-decoration>
        <SeasonalSnow compact settling />
        <svg className="seasonal-snow-bank" viewBox="0 0 400 16" preserveAspectRatio="none" focusable="false">
          <defs>
            <linearGradient id={`${id}-ice`} x1="0" y1="0" x2="0" y2="1" gradientUnits="objectBoundingBox">
              <stop stopColor="#ffffff" />
              <stop offset=".58" stopColor="#f4fafd" />
              <stop offset="1" stopColor="#bcd2dd" />
            </linearGradient>
            <path id={`${id}-ridge`} d="M0 0C.06-.05 .12-1.22 .21-.92C.28-.73 .30-.22 .40-.44C.47-.64 .53-.91 .62-.57C.72-.13 .78-.45 .85-.25Q.94-.02 1 0Z" />
          </defs>
          <g fill={`url(#${id}-ice)`}>
            <use href={`#${id}-ridge`} transform="translate(18 15) scale(193 11)" />
            <use href={`#${id}-ridge`} transform="translate(382 15) scale(-153 8.8)" />
          </g>
        </svg>
      </div>
    </SeasonalMotionArea>
  );
}
