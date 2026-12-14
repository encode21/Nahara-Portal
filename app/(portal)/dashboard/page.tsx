import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import {
  KasEntry,
  Pengaduan,
  Warga,
  Iuran,
  WargaWithIuran,
  EmergencyIncident,
} from "@/lib/types";
import { getCurrentMonthStart, normalizeMonthDate } from "@/lib/utils";
import { getLingkunganSnapshot } from "@/lib/lingkungan/fetch";
import { aggregateSituation } from "@/lib/situation/aggregate";
import { getManualSituationAlerts } from "@/lib/situation/manual";
import { SaldoCard } from "@/components/dashboard/SaldoCard";
import { PengaduanTerkini } from "@/components/dashboard/PengaduanTerkini";
import { SituationCenter } from "@/components/dashboard/SituationCenter";
import { DashboardCommunity } from "@/components/dashboard/DashboardCommunity";
import { QuickActions } from "@/components/dashboard/QuickActions";
import { DashboardGreeting } from "@/components/dashboard/DashboardGreeting";
import { WhatsAppGroupCard } from "@/components/dashboard/WhatsAppGroupCard";
import { ArrowUpRight } from "lucide-react";
import { SeasonalWelcome } from "@/components/seasonal/SeasonalDecorations";

type WargaWithIuranRows = Warga & { iuran: Pick<Iuran, "status" | "bulan">[] };

function mapWargaWithIuran(
  wargaList: WargaWithIuranRows[],
  bulanIni: string,
): WargaWithIuran[] {
  return wargaList.map((w) => ({
    id: w.id,
    nama: w.nama,
    blok: w.blok,
    blok_row: w.blok_row,
    nomor_kavling: w.nomor_kavling ?? 0,
    status_hunian: w.status_hunian,
    telepon: w.telepon ?? undefined,
    iuran_lunas:
      w.iuran?.some(
        (i) => normalizeMonthDate(i.bulan) === bulanIni && i.status,
      ) ?? false,
  }));
}

export default async function DashboardPage() {
  const supabase = createClient();
  const bulanIni = getCurrentMonthStart();

  const [
    kasRes,
    wargaRes,
    pengaduanRes,
    pengaduanBaruRes,
    lingkungan,
    emergencyRes,
    manualAlerts,
  ] = await Promise.all([
    supabase.from("kas_entries").select("*"),
    supabase
      .from("warga")
      .select("*, iuran (status, bulan)")
      .order("blok_row"),
    supabase
      .from("pengaduan")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(3),
    supabase
      .from("pengaduan")
      .select("id", { count: "exact", head: true })
      .eq("status", "Baru"),
    getLingkunganSnapshot(),
    supabase
      .from("emergency_incidents")
      .select("*")
      .neq("status", "Selesai")
      .order("created_at", { ascending: false })
      .limit(5),
    getManualSituationAlerts(),
  ]);

  const kasEntries = (kasRes.data ?? []) as KasEntry[];
  const wargaList = (wargaRes.data ?? []) as WargaWithIuranRows[];
  const pengaduanList = (pengaduanRes.data ?? []) as Pengaduan[];

  const wargaData = mapWargaWithIuran(wargaList, bulanIni);

  const totalPemasukan = kasEntries
    .filter((e) => e.type === "pemasukan")
    .reduce((s, e) => s + e.amount, 0);
  const totalPengeluaran = kasEntries
    .filter((e) => e.type === "pengeluaran")
    .reduce((s, e) => s + e.amount, 0);
  const saldo = totalPemasukan - totalPengeluaran;

  const monthStart = getCurrentMonthStart();
  const pemasukanBulan = kasEntries
    .filter((e) => e.type === "pemasukan" && e.date >= monthStart)
    .reduce((s, e) => s + e.amount, 0);
  const pengeluaranBulan = kasEntries
    .filter((e) => e.type === "pengeluaran" && e.date >= monthStart)
    .reduce((s, e) => s + e.amount, 0);

  const pengaduanBaru = pengaduanBaruRes.count ?? 0;
  const emergencies = (emergencyRes.data ?? []) as EmergencyIncident[];
  const situation = aggregateSituation({
    lingkungan,
    emergencies,
    manualAlerts,
  });

  return (
    <div className="space-y-5 sm:space-y-7">
      <SeasonalWelcome>
        <header className="space-y-1">
          <DashboardGreeting />
        </header>
      </SeasonalWelcome>

      <DashboardCommunity wargaData={wargaData}>
        <WhatsAppGroupCard />
      </DashboardCommunity>

      <QuickActions />
      <SituationCenter bundle={situation} lingkungan={lingkungan} />

      <section aria-labelledby="dashboard-summary-title">
        <h2 id="dashboard-summary-title" className="mb-3 font-display text-lg font-semibold text-ink">Kabar warga</h2>
        <div className="overflow-hidden rounded-2xl border border-sand-200 bg-white sm:grid sm:grid-cols-2">
          <SaldoCard
            saldo={saldo}
            pemasukanBulan={pemasukanBulan}
            pengeluaranBulan={pengeluaranBulan}
          />
          <div className="grid grid-cols-2 divide-x divide-sand-200 border-t border-sand-200 sm:border-l sm:border-t-0">
            <Link href="/info-warga" className="p-5 transition hover:bg-sand-100">
              <p className="flex items-center justify-between text-xs text-ink-soft">Warga <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" /></p>
              <p className="mt-2 font-display text-2xl font-semibold text-ink">{wargaList.length}</p>
              <p className="mt-1 text-xs text-ink-faint">Terdaftar</p>
            </Link>
            <Link href="/pengaduan?tab=validasi" className="p-5 transition hover:bg-sand-100">
              <p className="flex items-center justify-between text-xs text-ink-soft">Pengaduan <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" /></p>
              <p className="mt-2 font-display text-2xl font-semibold text-ink">{pengaduanBaru}</p>
              <p className="mt-1 text-xs text-ink-faint">Menunggu validasi</p>
            </Link>
          </div>
        </div>
      </section>

      <PengaduanTerkini pengaduan={pengaduanList} />
    </div>
  );
}
