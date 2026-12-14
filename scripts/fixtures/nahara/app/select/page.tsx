"use client";

import { useState } from "react";
import { Select } from "@/components/ui/Select";

/** Isolated form fixture: submissions stay in the browser and never reach an API. */
export default function SelectFixture() {
  const [blok, setBlok] = useState("");
  const [nomor, setNomor] = useState("");
  const [modal, setModal] = useState(false);
  const [choice, setChoice] = useState("a");
  const [submitted, setSubmitted] = useState("");
  return (
    <main className="mx-auto max-w-lg space-y-6 p-4">
      <h1 className="text-xl font-semibold">Select regression fixture</h1>
      <form className="space-y-4" onSubmit={(event) => {
        event.preventDefault();
        setSubmitted(JSON.stringify(Object.fromEntries(new FormData(event.currentTarget))));
      }}>
        <div>
          <label className="label" htmlFor="fixture-blok">Blok</label>
          <Select id="fixture-blok" name="blok" value={blok} required onValueChange={(value) => { setBlok(value); setNomor(""); }}>
            <option value="">Pilih blok</option>
            <option value="closed" disabled>Blok penuh</option>
            {Array.from({ length: 40 }, (_, i) => <option key={i} value={`B${i + 1}`}>Blok {i + 1}</option>)}
          </Select>
        </div>
        <div>
          <label className="label" htmlFor="fixture-nomor">Nomor rumah</label>
          <Select id="fixture-nomor" name="nomor" value={nomor} required disabled={!blok} onValueChange={setNomor}>
            <option value="">Pilih nomor</option>
            {blok && <option value={`${blok}-01`}>01</option>}
            {blok && <option value={`${blok}-02`}>02</option>}
          </Select>
        </div>
        <button className="btn-primary" type="submit">Simpan fixture</button>
        <output className="block break-words" aria-label="Hasil form">{submitted || "Belum dikirim"}</output>
      </form>
      <button type="button" className="btn-secondary" onClick={() => setModal(true)}>Buka modal fixture</button>
      {modal && (
        <div className="fixed inset-0 z-[120] flex items-end justify-center bg-black/40 p-4 sm:items-center">
          <div role="dialog" aria-modal="true" aria-labelledby="fixture-modal-title" className="max-h-[70vh] w-full max-w-md overflow-auto rounded-2xl bg-white p-5">
            <h2 id="fixture-modal-title" className="mb-4 font-semibold">Pilihan di dalam modal</h2>
            <label className="label" htmlFor="fixture-modal-select">Kategori</label>
            <Select id="fixture-modal-select" value={choice} onValueChange={setChoice}>
              <option value="a">Pilihan A</option>
              <option value="b">Pilihan dengan judul panjang agar pembungkusan teks dan batas layar ponsel dapat diperiksa</option>
              <option value="disabled" disabled>Pilihan nonaktif</option>
            </Select>
            <button type="button" className="btn-secondary mt-4" onClick={() => setModal(false)}>Tutup modal fixture</button>
          </div>
        </div>
      )}
    </main>
  );
}
