"use client";

import { useRef, useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { ArrowUpRight, MapPin, X } from "lucide-react";
import type { WargaWithIuran } from "@/lib/types";

const PetaLingkunganCard = dynamic(
  () => import("@/components/map/PetaLingkunganCard").then((mod) => mod.PetaLingkunganCard),
  { loading: () => <p className="py-12 text-center text-sm text-ink-soft" role="status">Memuat peta lingkungan…</p> },
);

export function DashboardCommunity({
  wargaData,
  children,
}: {
  wargaData: WargaWithIuran[];
  children: ReactNode;
}) {
  const [mapOpen, setMapOpen] = useState(false);
  const mapButton = useRef<HTMLButtonElement>(null);

  return (
    <section aria-label="Lingkungan dan komunitas" className="space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        <button
          ref={mapButton}
          type="button"
          onClick={() => setMapOpen((open) => !open)}
          aria-expanded={mapOpen}
          aria-controls="dashboard-map"
          className="group relative flex min-h-40 flex-col justify-end overflow-hidden rounded-2xl border border-[#d5dfd0] bg-[#edf1e7] p-4 text-left transition hover:border-gold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold-dark sm:min-h-44 sm:p-5"
        >
          <Image src="/siteplan.jpg" alt="" fill sizes="(max-width: 767px) 50vw, 600px" className="pointer-events-none object-cover object-top opacity-20" />
          <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#edf1e7] via-[#edf1e7]/80 to-transparent" aria-hidden="true" />
          <span className="relative mb-auto flex w-full items-center justify-between text-[#40513b]" aria-hidden="true">
            <MapPin className="h-6 w-6" />
            <ArrowUpRight className="h-4 w-4" />
          </span>
          <span className="relative mt-5 font-display text-base font-semibold leading-tight text-ink sm:text-lg">Peta lingkungan</span>
          <span className="relative mt-1 text-xs text-ink-soft">{mapOpen ? "Tutup peta" : "Cari blok & rumah"}</span>
        </button>
        {children}
      </div>
      <div id="dashboard-map" hidden={!mapOpen}>
        {mapOpen && (
          <div className="rounded-2xl border border-sand-200 bg-white p-3 sm:p-5">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="font-display text-lg font-semibold text-ink">Peta lingkungan</h2>
              <button
                type="button"
                onClick={() => { setMapOpen(false); mapButton.current?.focus(); }}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2 text-xs font-medium text-ink-soft hover:bg-sand-100"
              >
                Tutup peta <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <PetaLingkunganCard wargaData={wargaData} />
          </div>
        )}
      </div>
    </section>
  );
}
