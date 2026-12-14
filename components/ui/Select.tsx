"use client";

import { Children, Fragment, isValidElement, useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown, Search } from "lucide-react";
import { cn } from "@/lib/utils";

type Option = { value: string; label: string; disabled: boolean };
type Props = {
  value: string | number;
  onValueChange: (value: string) => void;
  children: ReactNode;
  id?: string;
  name?: string;
  className?: string;
  disabled?: boolean;
  required?: boolean;
  "aria-label"?: string;
};

function readOptions(children: ReactNode): Option[] {
  return Children.toArray(children).flatMap((child) => {
    if (!isValidElement<{ value?: string | number; children?: ReactNode; disabled?: boolean }>(child)) return [];
    if (child.type === Fragment) return readOptions(child.props.children);
    if (child.type !== "option") return [];
    const label = Children.toArray(child.props.children).join("").replace(/\s+/g, " ").trim();
    return [{ value: String(child.props.value ?? label), label, disabled: !!child.props.disabled }];
  });
}

/** Searchable single select; the hidden native control retains form validation. */
export function Select({ value, onValueChange, children, id: providedId, name, className, disabled, required, "aria-label": label }: Props) {
  const generatedId = useId();
  const id = providedId ?? generatedId;
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const popup = useRef<HTMLDivElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [invalid, setInvalid] = useState(false);
  const [portalRoot, setPortalRoot] = useState<Element | null>(null);
  const [placement, setPlacement] = useState({ above: false, top: 0, left: 0, width: 272, maxHeight: 300 });
  const options = readOptions(children);
  const selected = options.find((option) => option.value === String(value)) ?? options[0];
  const filterOptions = (text: string) => options.filter((option) => option.label.toLocaleLowerCase("id-ID").includes(text.trim().toLocaleLowerCase("id-ID")));
  const filtered = filterOptions(query);

  useEffect(() => { setInvalid(false); if (disabled) setOpen(false); }, [value, disabled]);

  useEffect(() => {
    if (!open) return;
    const dialog = root.current?.closest('[role="dialog"]');
    setPortalRoot(dialog ?? document.body);
    function position() {
      const rect = trigger.current!.getBoundingClientRect();
      const viewport = window.visualViewport;
      const offsetTop = viewport?.offsetTop ?? 0;
      const offsetLeft = viewport?.offsetLeft ?? 0;
      const viewportWidth = viewport?.width ?? innerWidth;
      const top = Math.max(offsetTop, dialog ? offsetTop : document.querySelector(".seasonal-header")?.getBoundingClientRect().bottom ?? 0);
      const nav = dialog ? null : document.querySelector(".seasonal-mobile-nav")?.getBoundingClientRect();
      const bottom = Math.min((viewport?.height ?? innerHeight) + offsetTop, nav?.height ? nav.top - 8 : innerHeight);
      const below = bottom - rect.bottom - 8;
      const above = rect.top - top - 8;
      const opensAbove = below < 280 && above > below;
      const width = Math.min(Math.max(rect.width, 272), viewportWidth - 16);
      setPlacement({ above: opensAbove, top: opensAbove ? rect.top - 8 : rect.bottom + 8, left: Math.max(offsetLeft + 8, Math.min(rect.left, offsetLeft + viewportWidth - width - 8)), width, maxHeight: Math.max(120, Math.min(320, opensAbove ? above : below)) });
    }
    function outside(event: MouseEvent) {
      if (!root.current?.contains(event.target as Node) && !popup.current?.contains(event.target as Node)) setOpen(false);
    }
    position();
    document.addEventListener("click", outside, true);
    window.addEventListener("resize", position);
    window.addEventListener("scroll", position, true);
    window.visualViewport?.addEventListener("resize", position);
    return () => {
      document.removeEventListener("click", outside, true);
      window.removeEventListener("resize", position);
      window.removeEventListener("scroll", position, true);
      window.visualViewport?.removeEventListener("resize", position);
    };
  }, [open]);

  useEffect(() => { if (open && portalRoot) search.current?.focus({ preventScroll: true }); }, [open, portalRoot]);
  useEffect(() => { if (open) list.current?.children[activeIndex]?.scrollIntoView({ block: "nearest" }); }, [open, activeIndex, query, portalRoot]);

  function show() {
    if (disabled) return;
    setQuery("");
    const selectedIndex = options.findIndex((option) => option.value === String(value) && !option.disabled);
    setActiveIndex(selectedIndex >= 0 ? selectedIndex : options.findIndex((option) => !option.disabled));
    setOpen(true);
  }
  function close() { setOpen(false); trigger.current?.focus({ preventScroll: true }); }
  function choose(option: Option) {
    if (disabled || option.disabled) return;
    onValueChange(option.value);
    setInvalid(false);
    close();
  }
  function onSearchKey(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing) return;
    if (event.key === "Escape") { event.preventDefault(); event.stopPropagation(); close(); }
    else if (event.key === "Tab") close();
    else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const enabled = filtered.flatMap((option, index) => option.disabled ? [] : [index]);
      if (enabled.length) setActiveIndex(enabled[(enabled.indexOf(activeIndex) + (event.key === "ArrowDown" ? 1 : -1) + enabled.length) % enabled.length]);
    } else if (event.key === "Enter") {
      event.preventDefault();
      if (filtered[activeIndex]) choose(filtered[activeIndex]);
    }
  }

  return (
    <div ref={root} className="contents" onBlur={(event) => {
      if (!root.current?.contains(event.relatedTarget) && !popup.current?.contains(event.relatedTarget)) setOpen(false);
    }}>
      <button
        ref={trigger} id={id} type="button" role="combobox" aria-label={label ?? (providedId ? undefined : selected?.label ?? "Pilihan")}
        aria-haspopup="listbox" aria-expanded={open} aria-controls={open ? `${id}-options` : undefined}
        aria-required={required || undefined} aria-invalid={invalid || undefined} aria-describedby={invalid ? `${id}-error` : undefined}
        disabled={disabled} onClick={() => open ? close() : show()}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown" || event.key === "ArrowUp") { event.preventDefault(); show(); }
        }}
        className={cn("input inline-flex min-h-11 max-w-full items-center justify-between gap-3 text-left disabled:cursor-not-allowed disabled:opacity-50", className, invalid && "border-red-500")}
      >
        <span className="truncate">{selected?.label ?? "Pilih opsi"}</span>
        <ChevronDown className={cn("h-4 w-4 shrink-0 text-ink-soft", open && "rotate-180")} aria-hidden="true" />
      </button>
      <select
        id={`${id}-native`} name={name} value={value} disabled={disabled} required={required}
        hidden tabIndex={-1} aria-hidden="true"
        onChange={(event) => onValueChange(event.target.value)}
        onInvalid={(event) => {
          event.preventDefault();
          setInvalid(true);
          const first = event.currentTarget.form?.querySelector("input:invalid, select:invalid, textarea:invalid");
          if (!first || first === event.currentTarget) trigger.current?.focus();
        }}
      >{children}</select>
      {invalid && <p id={`${id}-error`} role="alert" className="mt-1 text-xs text-red-700">Pilih salah satu opsi.</p>}
      {open && portalRoot && createPortal(
        <div ref={popup} className="fixed z-[200] flex flex-col overflow-hidden rounded-2xl border border-sand-200 bg-white p-2 text-ink shadow-lift" style={{ top: placement.top, left: placement.left, width: placement.width, maxHeight: placement.maxHeight, transform: placement.above ? "translateY(-100%)" : undefined }}>
          <div className="relative mb-2 shrink-0">
            <Search className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-ink-soft" aria-hidden="true" />
            <input
              ref={search} role="combobox" aria-label="Cari pilihan" aria-autocomplete="list" aria-expanded={open} aria-controls={`${id}-options`}
              aria-activedescendant={filtered[activeIndex] ? `${id}-option-${activeIndex}` : undefined}
              value={query} placeholder="Cari pilihan…" autoComplete="off"
              onChange={(event) => { setQuery(event.target.value); setActiveIndex(filterOptions(event.target.value).findIndex((option) => !option.disabled)); }} onKeyDown={onSearchKey}
              className="h-11 w-full rounded-xl border border-sand-200 bg-sand-50 pl-9 pr-3 text-base text-ink placeholder:text-ink-soft focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold sm:text-sm"
            />
          </div>
          <ul ref={list} id={`${id}-options`} role="listbox" tabIndex={-1} aria-label={label ?? "Pilihan"} className="min-h-0 overflow-y-auto overscroll-contain [scrollbar-color:#c9b98e_transparent] [scrollbar-width:thin] [&::-webkit-scrollbar]:w-1 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-[#c9b98e]">
            {filtered.map((option, index) => (
              <li key={option.value} id={`${id}-option-${index}`} role="option" aria-selected={option.value === selected?.value} aria-disabled={option.disabled || undefined}
                onMouseDown={(event) => event.preventDefault()} onMouseEnter={() => !option.disabled && setActiveIndex(index)} onClick={() => choose(option)}
                className={cn("flex min-h-11 items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-sm", option.disabled ? "cursor-not-allowed text-ink-faint" : "cursor-pointer text-ink", !option.disabled && index === activeIndex && "bg-[#edf3e9] text-[#244936]", option.value === selected?.value && "font-semibold")}
              >
                <span className="min-w-0 break-words">{option.label}</span>{option.value === selected?.value && <Check className="h-4 w-4 shrink-0" aria-hidden="true" />}
              </li>
            ))}
          </ul>
          {!filtered.length && <p role="status" className="px-3 py-4 text-sm text-ink-soft">Pilihan tidak ditemukan.</p>}
        </div>, portalRoot,
      )}
    </div>
  );
}
