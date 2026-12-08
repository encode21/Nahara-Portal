"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { LoadingSpinner } from "@/components/ui/Loading";
import { getSupabaseErrorMessage } from "@/lib/supabase/errors";
import { PUBLIC_LIMITS, clampText } from "@/lib/validation/publicForms";

type Jenis = "diri_sendiri" | "orang_lain" | "feedback_saja";

const JENIS: { id: Jenis; label: string }[] = [
  { id: "diri_sendiri", label: "Saya bersedia mencalonkan diri" },
  { id: "orang_lain", label: "Saya mengusulkan warga lain" },
  { id: "feedback_saja", label: "Hanya memberi masukan untuk pengurus" },
];

const TEXT_MAX = 2000;

export default function PencalonanPage() {
  const supabase = createClient();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [form, setForm] = useState({
    nama_pengirim: "",
    blok_pengirim: "",
    no_hp: "",
    jenis: "diri_sendiri" as Jenis,
    posisi: "ketua",
    nama_kandidat: "",
    blok_kandidat: "",
    visi: "",
    misi: "",
    alasan: "",
    feedback_baik: "",
    feedback_perbaikan: "",
  });
  const set = (key: keyof typeof form) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
  ) => setForm({ ...form, [key]: e.target.value });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const t = (v: string, max = TEXT_MAX) => clampText(v, max) || null;
    const { jenis } = form;

    if (jenis === "feedback_saja" && !form.feedback_baik.trim() && !form.feedback_perbaikan.trim()) {
      setError("Isi minimal satu kolom masukan untuk pengurus.");
      return;
    }

    setLoading(true);
    const { error: insertError } = await supabase.from("pencalonan").insert({
      nama_pengirim: clampText(form.nama_pengirim, PUBLIC_LIMITS.nama),
      blok_pengirim: clampText(form.blok_pengirim, PUBLIC_LIMITS.blok),
      no_hp: clampText(form.no_hp, PUBLIC_LIMITS.phone),
      jenis,
      posisi: jenis === "feedback_saja" ? null : form.posisi,
      nama_kandidat: jenis === "orang_lain" ? t(form.nama_kandidat, PUBLIC_LIMITS.nama) : null,
      blok_kandidat: jenis === "orang_lain" ? t(form.blok_kandidat, PUBLIC_LIMITS.blok) : null,
      visi: jenis === "diri_sendiri" ? t(form.visi) : null,
      misi: jenis === "diri_sendiri" ? t(form.misi) : null,
      alasan: jenis === "orang_lain" ? t(form.alasan) : null,
      feedback_baik: t(form.feedback_baik),
      feedback_perbaikan: t(form.feedback_perbaikan),
    });
    setLoading(false);

    if (insertError) {
      setError(getSupabaseErrorMessage(insertError) ?? "Gagal mengirim. Silakan coba lagi.");
      return;
    }
    setSent(true);
  }

  if (sent) {
    return (
      <div className="mx-auto max-w-lg py-4">
        <div className="glass-card text-center">
          <h1 className="font-display text-2xl font-bold text-slate-900">Terima kasih</h1>
          <p className="mt-2 text-sm text-slate-600">
            Usulan dan masukan Anda sudah diterima panitia. Data hanya dapat dibaca oleh panitia,
            bukan oleh pengurus. Panitia akan menghubungi lewat nomor HP bila perlu verifikasi.
          </p>
        </div>
      </div>
    );
  }

  const candidate = form.jenis !== "feedback_saja";

  return (
    <div className="mx-auto max-w-lg py-4">
      <div className="mb-8 text-center">
        <h1 className="font-display text-2xl font-bold text-slate-900">
          Pencalonan Ketua &amp; Pengurus Paguyuban
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Usulkan kandidat, nyatakan kesediaan, atau beri masukan untuk kepengurusan saat ini.
          Isian hanya dibaca oleh panitia.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="glass-card space-y-4">
        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <fieldset className="space-y-2">
          <legend className="label">Data Anda</legend>
          <input className="input" placeholder="Nama" aria-label="Nama" value={form.nama_pengirim}
            onChange={set("nama_pengirim")} required minLength={2} maxLength={PUBLIC_LIMITS.nama} />
          <input className="input" placeholder="Nomor blok, mis. NHT-1/05" aria-label="Nomor blok"
            value={form.blok_pengirim} onChange={set("blok_pengirim")} required maxLength={PUBLIC_LIMITS.blok} />
          <input className="input" type="tel" placeholder="No. HP / WhatsApp" aria-label="No. HP"
            value={form.no_hp} onChange={set("no_hp")} required minLength={8} maxLength={PUBLIC_LIMITS.phone} />
          <p className="text-xs text-slate-500">Untuk verifikasi bahwa Anda warga Nahara. Tidak ditampilkan publik.</p>
        </fieldset>

        <fieldset className="space-y-2">
          <legend className="label">Jenis isian</legend>
          {JENIS.map((j) => (
            <label key={j.id} className="flex items-center gap-2 text-sm text-slate-700">
              <input type="radio" name="jenis" value={j.id} checked={form.jenis === j.id} onChange={set("jenis")} />
              {j.label}
            </label>
          ))}
        </fieldset>

        {candidate && (
          <fieldset className="space-y-2">
            <legend className="label">Posisi</legend>
            {[
              { id: "ketua", label: "Ketua paguyuban" },
              { id: "pengurus", label: "Pengurus" },
            ].map((p) => (
              <label key={p.id} className="flex items-center gap-2 text-sm text-slate-700">
                <input type="radio" name="posisi" value={p.id} checked={form.posisi === p.id} onChange={set("posisi")} />
                {p.label}
              </label>
            ))}
          </fieldset>
        )}

        {form.jenis === "orang_lain" && (
          <>
            <div>
              <label className="label" htmlFor="nama_kandidat">Nama warga yang diusulkan</label>
              <input id="nama_kandidat" className="input" value={form.nama_kandidat} onChange={set("nama_kandidat")}
                required maxLength={PUBLIC_LIMITS.nama} />
            </div>
            <div>
              <label className="label" htmlFor="blok_kandidat">Blok warga yang diusulkan</label>
              <input id="blok_kandidat" className="input" value={form.blok_kandidat} onChange={set("blok_kandidat")}
                maxLength={PUBLIC_LIMITS.blok} />
            </div>
            <div>
              <label className="label" htmlFor="alasan">Alasan mengusulkan</label>
              <textarea className="input min-h-24 resize-y" id="alasan" rows={4} value={form.alasan} onChange={set("alasan")}
                required maxLength={TEXT_MAX} />
              <p className="mt-1 text-xs text-slate-500">
                Nama kandidat tidak akan diumumkan sebelum yang bersangkutan menyatakan bersedia.
              </p>
            </div>
          </>
        )}

        {form.jenis === "diri_sendiri" && (
          <>
            <div>
              <label className="label" htmlFor="visi">Visi</label>
              <textarea className="input min-h-24 resize-y" id="visi" rows={3} value={form.visi} onChange={set("visi")}
                required maxLength={TEXT_MAX} />
            </div>
            <div>
              <label className="label" htmlFor="misi">Misi</label>
              <textarea className="input min-h-24 resize-y" id="misi" rows={5} value={form.misi} onChange={set("misi")}
                required maxLength={TEXT_MAX} />
            </div>
          </>
        )}

        <fieldset className="space-y-2">
          <legend className="label">
            Masukan untuk kepengurusan saat ini{candidate ? " (opsional)" : ""}
          </legend>
          <label className="block text-sm text-slate-600" htmlFor="feedback_baik">Yang sudah berjalan baik</label>
          <textarea className="input min-h-24 resize-y" id="feedback_baik" rows={3}
            value={form.feedback_baik} onChange={set("feedback_baik")} maxLength={TEXT_MAX} />
          <label className="block text-sm text-slate-600" htmlFor="feedback_perbaikan">Yang perlu diperbaiki</label>
          <textarea className="input min-h-24 resize-y" id="feedback_perbaikan" rows={3}
            value={form.feedback_perbaikan} onChange={set("feedback_perbaikan")} maxLength={TEXT_MAX} />
        </fieldset>

        <button type="submit" className="btn-primary w-full" disabled={loading}>
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <LoadingSpinner /> Mengirim...
            </span>
          ) : (
            "Kirim"
          )}
        </button>
      </form>
    </div>
  );
}
