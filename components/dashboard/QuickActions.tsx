import Link from "next/link";
import { cn } from "@/lib/utils";
import {
  QUICK_ACTIONS,
  QUICK_ACTION_TONE_CLASS,
} from "@/lib/constants/quick-actions";

export function QuickActions() {
  return (
    <section>
      <h2 className="sr-only">Aksi cepat</h2>
      <div className="grid grid-cols-4 gap-1 rounded-2xl border border-sand-200 bg-white p-2 sm:gap-3">
        {QUICK_ACTIONS.map(({ href, label, hint, icon: Icon, tone }) => (
          <Link
            key={href}
            href={href}
            className={cn(
              "flex min-w-0 flex-col items-center gap-2 rounded-xl px-0.5 py-2 transition hover:bg-sand-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold-dark sm:flex-row sm:justify-center sm:gap-3 sm:px-3",
              tone === "danger" && "hover:bg-red-50",
            )}
          >
            <span
              className={cn(
                "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ring-1",
                QUICK_ACTION_TONE_CLASS[tone],
              )}
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="min-w-0 text-center sm:text-left">
              <span className="block text-[10px] font-semibold text-ink min-[375px]:text-[11px] sm:text-sm">{label}</span>
              <span className="hidden text-[11px] text-ink-faint sm:block">{hint}</span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
