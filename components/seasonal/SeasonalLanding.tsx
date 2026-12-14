"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { type ReactNode } from "react";
import { buildPortalUrl } from "@/lib/host";
import { useSeasonalTheme } from "./SeasonalThemeProvider";
import { SeasonalMotionArea, SeasonalSnow } from "./SeasonalDecorations";

export function SeasonalLanding({ children }: { children: ReactNode }) {
  const { active } = useSeasonalTheme();
  if (!active) return <>{children}</>;
  return (
    <>
      <section className="seasonal-hero" aria-label="Sambutan akhir tahun Cluster Nahara">
        <picture className="seasonal-hero-art">
          <source media="(max-width: 767px)" srcSet="/assets/seasonal/christmas-mobile.webp" />
          <Image src="/assets/seasonal/christmas-hero.webp" alt="" aria-hidden="true" fill loading="eager" fetchPriority="high"
            quality={85} sizes="100vw" className="seasonal-hero-image" />
        </picture>
        <div className="seasonal-hero-shade" aria-hidden="true" />
        <SeasonalMotionArea className="seasonal-hero-inner">
          <div className="seasonal-hero-copy">
            <h1>Cluster Nahara</h1>
            <h2 className="seasonal-serif">Selamat Natal <span>2026</span><br /><em>& Tahun Baru 2027</em></h2>
            <p>Semoga damai, kehangatan, dan harapan baru menyertai setiap rumah di Nahara.</p>
            <div className="seasonal-hero-actions">
              <a href={buildPortalUrl("/dashboard")} className="seasonal-button seasonal-button--gold">
                Portal Warga <ArrowUpRight size={17} aria-hidden="true" />
              </a>
              <Link href="/pengumuman" className="seasonal-button seasonal-button--outline">Pengumuman</Link>
            </div>
          </div>
          <SeasonalSnow />
        </SeasonalMotionArea>
      </section>
      <section className="seasonal-campaign">
        <p className="seasonal-serif">Hangatnya kebersamaan.<br className="sm:hidden" /> Indahnya harapan baru.</p>
        <p>Dari dan untuk keluarga besar Nahara · Cimanggis Golf Estate</p>
      </section>
    </>
  );
}
