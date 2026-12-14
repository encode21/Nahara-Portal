"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { formatCurrency } from "@/lib/utils";

type SaldoCardProps = {
  saldo: number;
  pemasukanBulan: number;
  pengeluaranBulan: number;
};

export function SaldoCard({ saldo, pemasukanBulan, pengeluaranBulan }: SaldoCardProps) {
  return (
    <Link href="/keuangan" className="block p-5 transition hover:bg-sand-100" aria-label={`Lihat keuangan, saldo kas ${formatCurrency(saldo)}`}>
      <p className="flex items-center justify-between text-xs text-ink-soft">Saldo kas <ArrowUpRight className="h-4 w-4" aria-hidden="true" /></p>
      <p className="mt-2 font-display text-2xl font-semibold text-ink">{formatCurrency(saldo)}</p>
      <p className="mt-2 text-xs leading-relaxed text-ink-faint">
        Bulan ini: <span className="text-emerald-700">masuk {formatCurrency(pemasukanBulan)}</span> · keluar {formatCurrency(pengeluaranBulan)}
      </p>
    </Link>
  );
}
