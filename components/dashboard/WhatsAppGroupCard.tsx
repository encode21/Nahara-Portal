import Image from "next/image";
import { ArrowUpRight, MessageCircle } from "lucide-react";
import { WHATSAPP_GROUP } from "@/lib/constants/community";

export function WhatsAppGroupCard() {
  return (
    <section className="flex flex-col overflow-hidden rounded-2xl border border-emerald-900/15 bg-[#174936] text-white" aria-labelledby="whatsapp-group-title">
      <a
        href={WHATSAPP_GROUP.inviteUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Gabung grup WhatsApp ${WHATSAPP_GROUP.name}`}
        className="flex flex-1 flex-col p-4 transition hover:bg-white/5 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white sm:p-5"
      >
        <span className="mb-auto flex items-center justify-between text-emerald-100" aria-hidden="true">
          <MessageCircle className="h-6 w-6" />
          <ArrowUpRight className="h-4 w-4" />
        </span>
        <h2 id="whatsapp-group-title" className="mt-3 font-display text-base font-semibold leading-tight sm:text-lg">Grup WhatsApp</h2>
        <p className="mt-1 text-xs text-emerald-100">{WHATSAPP_GROUP.name}</p>
      </a>
      <details className="border-t border-white/15">
        <summary className="flex min-h-11 cursor-pointer items-center px-4 text-xs text-emerald-100 transition hover:bg-white/5 sm:px-5">Lihat kode QR</summary>
        <div className="px-3 pb-3">
          <Image src={WHATSAPP_GROUP.qrImagePath} alt={`QR untuk bergabung ke grup WhatsApp ${WHATSAPP_GROUP.name}`} width={344} height={260} className="mx-auto h-auto w-[172px] max-w-full rounded-lg bg-white" />
        </div>
      </details>
    </section>
  );
}
