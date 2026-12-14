import Link from "next/link";
import type { Pengaduan } from "@/lib/types";
import { timeAgo } from "@/lib/utils";
import { StatusBadge, getPengaduanVariant } from "@/components/ui/StatusBadge";
import { pengaduanStatusLabel } from "@/lib/constants/pengaduan";

type PengaduanTerkiniProps = {
  pengaduan: Pengaduan[];
};

export function PengaduanTerkini({ pengaduan }: PengaduanTerkiniProps) {
  return (
    <section className="rounded-2xl border border-sand-200 bg-white p-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-display text-base font-semibold text-ink">Pengaduan terbaru</h2>
        <Link href="/pengaduan" className="inline-flex min-h-11 items-center text-xs font-medium text-gold-dark hover:underline">Lihat semua</Link>
      </div>
      {pengaduan.length === 0 ? (
        <p className="mt-4 flex-1 text-sm text-slate-500">Belum ada pengaduan.</p>
      ) : (
        <div className="divide-y divide-sand-200">
          {pengaduan.map((p) => (
            <Link
              key={p.id}
              href={`/pengaduan/${p.id}`}
              className="block py-3 transition hover:text-gold-dark"
            >
              <div className="flex items-start justify-between gap-2">
                <p className="text-xs font-medium text-ink-soft">{p.kategori} · {timeAgo(p.created_at)}</p>
                <StatusBadge
                  status={pengaduanStatusLabel(p.status)}
                  variant={getPengaduanVariant(p.status)}
                />
              </div>
              <p className="mt-2 line-clamp-1 text-sm text-ink">{p.deskripsi}</p>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
