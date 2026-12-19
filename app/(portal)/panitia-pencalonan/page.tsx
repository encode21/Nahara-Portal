import { createClient } from "@/lib/supabase/server";
import { canReadPencalonan } from "@/lib/auth/roles";

export const dynamic = "force-dynamic";

type Row = {
  id: string;
  created_at: string;
  nama_pengirim: string;
  blok_pengirim: string;
  no_hp: string;
  jenis: "diri_sendiri" | "orang_lain" | "feedback_saja";
  posisi: "ketua" | "pengurus" | null;
  nama_kandidat: string | null;
  blok_kandidat: string | null;
  visi: string | null;
  misi: string | null;
  alasan: string | null;
  feedback_baik: string | null;
  feedback_perbaikan: string | null;
};

const JENIS_LABEL: Record<Row["jenis"], string> = {
  diri_sendiri: "Mencalonkan diri",
  orang_lain: "Mengusulkan warga lain",
  feedback_saja: "Masukan saja",
};

function Field({ label, value }: { label: string; value: string | null }) {
  if (!value) return null;
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p>
      <p className="whitespace-pre-wrap text-sm text-slate-800">{value}</p>
    </div>
  );
}

export default async function PanitiaPencalonanPage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!canReadPencalonan(user)) {
    return <p className="py-10 text-center text-sm text-slate-500">Halaman ini khusus akun admin atau panitia.</p>;
  }

  const { data, error } = await supabase
    .from("pencalonan")
    .select("*")
    .order("created_at", { ascending: false });
  const rows = (data ?? []) as Row[];

  return (
    <div className="mx-auto max-w-3xl space-y-4 py-4">
      <h1 className="font-display text-2xl font-bold text-slate-900">Usulan Pencalonan &amp; Masukan</h1>
      <p className="text-sm text-slate-500">
        {rows.length} isian. Verifikasi pengirim lewat blok + no HP, dan minta kesediaan kandidat
        yang diusulkan warga lain sebelum namanya diumumkan.
      </p>
      {error && <p className="text-sm text-red-600">Gagal memuat data: {error.message}</p>}

      {rows.map((r) => (
        <article key={r.id} className="glass-card space-y-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="font-semibold text-slate-900">
              {JENIS_LABEL[r.jenis]}
              {r.posisi && ` · ${r.posisi === "ketua" ? "Ketua" : "Pengurus"}`}
            </p>
            <time className="text-xs text-slate-500">
              {new Date(r.created_at).toLocaleString("id-ID", { timeZone: "Asia/Jakarta" })}
            </time>
          </div>
          <p className="text-sm text-slate-600">
            Dari: {r.nama_pengirim} · {r.blok_pengirim} · {r.no_hp}
          </p>
          <Field label="Kandidat" value={r.nama_kandidat && `${r.nama_kandidat}${r.blok_kandidat ? ` (${r.blok_kandidat})` : ""}`} />
          <Field label="Visi" value={r.visi} />
          <Field label="Misi" value={r.misi} />
          <Field label="Alasan mengusulkan" value={r.alasan} />
          <Field label="Pengurus: sudah baik" value={r.feedback_baik} />
          <Field label="Pengurus: perlu diperbaiki" value={r.feedback_perbaikan} />
        </article>
      ))}
    </div>
  );
}
