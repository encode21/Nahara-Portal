"use client";

import Image from "next/image";
import { Check, Copy, Download, MailOpen, Share2, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useWargaIdentity } from "@/lib/hooks/useWargaIdentity";
import { useSeasonalTheme } from "./SeasonalThemeProvider";

const ECARD_IMAGE_PATH = "/assets/seasonal/ecard-natal-2026.jpg";
const ECARD_DOWNLOAD_NAME = "E-Card-Natal-2026-Keluarga-Besar-Nahara.jpg";
const STORAGE_KEY = "nahara:ecard:2026:seen";
const OPEN_EVENT = "nahara:open-ecard";

const SHARE_TITLE = "Selamat Natal 2026 & Tahun Baru 2027 — Keluarga Besar Nahara";
const SHARE_TEXT = [
  "Selamat Natal 2026 & Tahun Baru 2027",
  "",
  "Semoga Natal dan Tahun Baru membawa kegembiraan, harapan dan berkat baik kepada Anda dan Keluarga.",
  "",
  "Salam hangat,",
  "Keluarga Besar Nahara",
  "Cimanggis Golf Estate",
].join("\n");

type Stage = "sealed" | "opening" | "revealed";

export function openSeasonalEcard() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(OPEN_EVENT));
  }
}

export function SeasonalEcardModal() {
  const { active } = useSeasonalTheme();
  const { showPrompt } = useWargaIdentity();
  const [open, setOpen] = useState(false);
  const [stage, setStage] = useState<Stage>("sealed");
  const [sharing, setSharing] = useState(false);
  const [copied, setCopied] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const timersRef = useRef<number[]>([]);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  const startOpeningSequence = useCallback(() => {
    clearTimers();
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      setStage("revealed");
      return;
    }

    setStage("sealed");
    const t1 = window.setTimeout(() => setStage("opening"), 1100);
    const t2 = window.setTimeout(() => setStage("revealed"), 3050);
    timersRef.current = [t1, t2];
  }, [clearTimers]);

  const handleOpen = useCallback(() => {
    setStatusMessage(null);
    setCopied(false);
    setOpen(true);
    startOpeningSequence();
  }, [startOpeningSequence]);

  const handleClose = useCallback(() => {
    clearTimers();
    setOpen(false);
    try {
      window.localStorage.setItem(STORAGE_KEY, "1");
    } catch {
      // Ignore storage errors in private browsing modes.
    }
    const url = new URL(window.location.href);
    if (url.searchParams.has("ecard")) {
      url.searchParams.delete("ecard");
      window.history.replaceState({}, "", url.pathname + url.search + url.hash);
    }
  }, [clearTimers]);

  // Auto-open via ?ecard=1 share link (always) or once per device on first seasonal visit
  useEffect(() => {
    if (!active) return;
    const forceFromLink =
      new URLSearchParams(window.location.search).get("ecard") === "1";

    if (!forceFromLink && showPrompt) return;

    let seen = false;
    try {
      seen = window.localStorage.getItem(STORAGE_KEY) === "1";
    } catch {
      seen = false;
    }
    if (!forceFromLink && seen) return;

    const timer = window.setTimeout(() => {
      handleOpen();
    }, forceFromLink ? 350 : 700);
    return () => window.clearTimeout(timer);
  }, [active, showPrompt, handleOpen]);

  // Allow re-opening anytime from dashboard welcome banner or elsewhere
  useEffect(() => {
    if (!active) return;
    const onOpenRequest = () => handleOpen();
    window.addEventListener(OPEN_EVENT, onOpenRequest);
    return () => window.removeEventListener(OPEN_EVENT, onOpenRequest);
  }, [active, handleOpen]);

  // Escape key & scroll lock while modal is open
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") handleClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, handleClose]);

  useEffect(() => () => clearTimers(), [clearTimers]);

  const handleEnvelopeTap = () => {
    if (stage === "sealed") {
      clearTimers();
      setStage("opening");
      const t = window.setTimeout(() => setStage("revealed"), 1950);
      timersRef.current = [t];
    }
  };

  const getShareUrl = () => `${window.location.origin}/dashboard?ecard=1`;
  const getShareMessage = () =>
    `${SHARE_TEXT}\n\nBuka kartu ucapan:\n${getShareUrl()}`;

  const triggerDownload = useCallback((blob: Blob) => {
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = ECARD_DOWNLOAD_NAME;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }, []);

  const handleDownload = async () => {
    try {
      const response = await fetch(ECARD_IMAGE_PATH);
      const blob = await response.blob();
      triggerDownload(blob);
      setStatusMessage("E-card berhasil diunduh.");
    } catch {
      window.open(ECARD_IMAGE_PATH, "_blank", "noopener,noreferrer");
    }
  };

  const handleCopyGreeting = async () => {
    try {
      await navigator.clipboard.writeText(getShareMessage());
      setCopied(true);
      setStatusMessage("Ucapan & link e-card disalin.");
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setStatusMessage("Gagal menyalin ke clipboard.");
    }
  };

  const handleShare = async () => {
    if (sharing) return;
    setSharing(true);
    setStatusMessage(null);
    const shareUrl = getShareUrl();
    const shareMessage = getShareMessage();
    try {
      const response = await fetch(ECARD_IMAGE_PATH);
      const blob = await response.blob();
      const file = new File([blob], ECARD_DOWNLOAD_NAME, {
        type: blob.type || "image/jpeg",
      });

      if (navigator.share && navigator.canShare?.({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: SHARE_TITLE,
          text: shareMessage,
        });
        setStatusMessage("Terima kasih telah membagikan ucapan Nahara.");
        return;
      }

      if (navigator.share) {
        await navigator.share({
          title: SHARE_TITLE,
          text: SHARE_TEXT,
          url: shareUrl,
        });
        setStatusMessage("Terima kasih telah membagikan ucapan Nahara.");
        return;
      }

      // Desktop fallback: download the e-card image and open WhatsApp Web text + link share
      triggerDownload(blob);
      const waText = encodeURIComponent(shareMessage);
      window.open(`https://wa.me/?text=${waText}`, "_blank", "noopener,noreferrer");
      setStatusMessage("E-card diunduh & link ucapan siap dibagikan di WhatsApp.");
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        return;
      }
      setStatusMessage("Tidak dapat membuka menu bagikan. Silakan gunakan tombol Unduh.");
    } finally {
      setSharing(false);
    }
  };

  if (!active || !open) return null;

  return (
    <div
      className="seasonal-ecard-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Ucapan Natal 2026 & Tahun Baru 2027 Keluarga Besar Nahara"
      onClick={(event) => {
        if (event.target === event.currentTarget) handleClose();
      }}
    >
      <div className="seasonal-ecard-shell" data-stage={stage}>
        <button
          type="button"
          onClick={handleClose}
          className="seasonal-ecard-close"
          aria-label="Tutup ucapan e-card"
        >
          <X size={18} strokeWidth={2} />
        </button>

        {/* Stage 1 & 2: 3D Envelope Opening Animation */}
        <div
          className="seasonal-envelope-stage"
          aria-hidden={stage === "revealed"}
          onClick={handleEnvelopeTap}
        >
          <div className="seasonal-envelope">
            <div className="seasonal-envelope-back" />
            <div className="seasonal-envelope-card-peek">
              <Image
                src={ECARD_IMAGE_PATH}
                alt=""
                fill
                sizes="(max-width: 640px) 86vw, 440px"
                priority
                className="object-cover"
              />
            </div>
            <div className="seasonal-envelope-pocket" />
            <div className="seasonal-envelope-flap" />
            <div className="seasonal-envelope-seal">
              <Image
                src="/assets/nahara-badge.png"
                alt="Paguyuban Warga Nahara"
                width={38}
                height={38}
                className="rounded-full bg-white/95 p-0.5"
              />
            </div>
          </div>
          <p className="seasonal-envelope-caption">
            <MailOpen size={14} aria-hidden="true" />
            <span>
              {stage === "sealed"
                ? "Ucapan hangat dari Keluarga Besar Nahara..."
                : "Membuka kartu ucapan..."}
            </span>
          </p>
        </div>

        {/* Stage 3: Full E-Card + Share Actions */}
        <div className="seasonal-ecard-revealed">
          <div className="seasonal-ecard-frame">
            <Image
              src={ECARD_IMAGE_PATH}
              alt="E-Card Selamat Natal 2026 & Tahun Baru 2027 — Keluarga Besar Nahara"
              width={1600}
              height={1200}
              priority
              sizes="(max-width: 640px) 92vw, 600px"
              className="block h-auto w-full rounded-[14px]"
            />
          </div>

          <div className="seasonal-ecard-actions">
            <button
              type="button"
              onClick={handleShare}
              disabled={sharing}
              className="seasonal-ecard-btn seasonal-ecard-btn--primary"
            >
              <Share2 size={16} aria-hidden="true" />
              <span>{sharing ? "Menyiapkan..." : "Bagikan E-Card"}</span>
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="seasonal-ecard-btn seasonal-ecard-btn--secondary"
            >
              <Download size={16} aria-hidden="true" />
              <span>Unduh</span>
            </button>
            <button
              type="button"
              onClick={handleCopyGreeting}
              className="seasonal-ecard-btn seasonal-ecard-btn--secondary"
            >
              {copied ? (
                <Check size={16} aria-hidden="true" />
              ) : (
                <Copy size={16} aria-hidden="true" />
              )}
              <span>{copied ? "Tersalin" : "Salin Ucapan"}</span>
            </button>
          </div>

          {statusMessage && (
            <p className="seasonal-ecard-status" role="status">
              {statusMessage}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
