"use client";

import Image from "next/image";
import Link from "next/link";
import QRCode from "qrcode";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  FaArrowLeft,
  FaBackwardStep,
  FaCheck,
  FaDownload,
  FaForwardStep,
  FaLock,
  FaPause,
  FaPlay,
  FaShareNodes,
  FaXmark,
} from "react-icons/fa6";
import { jost } from "../fonts";
import { cn, formatTime } from "../utils";

export interface DemoTrack {
  number: string;
  title: string;
  subtitle?: string;
  src: string;
  downloadName: string;
  duration: string;
}

const TRACKS: DemoTrack[] = [
  {
    number: "01",
    title: "Un Viaje A La Isla",
    src: "/madeline/audio/UVALI.wav",
    downloadName: "01 - Un Viaje A La Isla.wav",
    duration: "3:26",
  },
  {
    number: "02",
    title: "La Juez",
    src: "/madeline/audio/LJ.wav",
    downloadName: "02 - La Juez.wav",
    duration: "1:55",
  },
  {
    number: "03",
    title: "Manglar",
    src: "/madeline/audio/M.wav",
    downloadName: "03 - Manglar.wav",
    duration: "4:53",
  },
  {
    number: "04",
    title: "MV",
    src: "/madeline/audio/MV.wav",
    downloadName: "04 - MV.wav",
    duration: "5:08",
  },
  {
    number: "05",
    title: "La Respuesta",
    src: "/madeline/audio/LR.wav",
    downloadName: "05 - La Respuesta.wav",
    duration: "2:38",
  },
  {
    number: "06",
    title: "Final",
    src: "/madeline/audio/F.wav",
    downloadName: "06 - Final.wav",
    duration: "1:45",
  },
  {
    number: "07",
    title: "Bonus Track",
    subtitle: "las aventuras de zepol y madi",
    src: "/madeline/audio/BT.wav",
    downloadName: "07 - Bonus Track (las aventuras de zepol y madi).wav",
    duration: "5:25",
  },
];

interface MadelineDemosProps {
  lockAction: () => Promise<void>;
}

export default function MadelineDemos({ lockAction }: MadelineDemosProps) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const qrCanvasRef = useRef<HTMLCanvasElement>(null);

  const [currentIndex, setCurrentIndex] = useState<number | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const [shareOpen, setShareOpen] = useState(false);
  const [shareUrl, setShareUrl] = useState("");
  const [copied, setCopied] = useState(false);
  const [canNativeShare, setCanNativeShare] = useState(false);

  const currentTrack = currentIndex !== null ? TRACKS[currentIndex] : null;

  const loadTrack = useCallback((index: number, autoplay: boolean) => {
    const audio = audioRef.current;
    const track = TRACKS[index];
    if (!audio || !track) return;

    setCurrentIndex(index);
    setCurrentTime(0);
    setDuration(0);

    if (audio.getAttribute("src") !== track.src) {
      audio.src = track.src;
      audio.load();
    }

    if (autoplay) {
      audio.play().catch(() => setIsPlaying(false));
    }
  }, []);

  const togglePlay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (currentIndex === null) {
      loadTrack(0, true);
      return;
    }

    if (audio.paused) {
      audio.play().catch(() => setIsPlaying(false));
    } else {
      audio.pause();
    }
  }, [currentIndex, loadTrack]);

  const handleRowClick = useCallback(
    (index: number) => {
      if (currentIndex === index) {
        togglePlay();
      } else {
        loadTrack(index, true);
      }
    },
    [currentIndex, loadTrack, togglePlay]
  );

  const handlePrev = useCallback(() => {
    const audio = audioRef.current;
    if (audio && audio.currentTime > 3) {
      audio.currentTime = 0;
      return;
    }
    const base = currentIndex ?? 0;
    const prev = (base - 1 + TRACKS.length) % TRACKS.length;
    loadTrack(prev, true);
  }, [currentIndex, loadTrack]);

  const handleNext = useCallback(() => {
    const base = currentIndex ?? -1;
    const next = (base + 1) % TRACKS.length;
    loadTrack(next, true);
  }, [currentIndex, loadTrack]);

  // MediaSession lock screen / system controls
  useEffect(() => {
    if (!currentTrack || !("mediaSession" in navigator)) return;
    const fullTitle = currentTrack.subtitle
      ? `${currentTrack.title} (${currentTrack.subtitle})`
      : currentTrack.title;

    navigator.mediaSession.metadata = new MediaMetadata({
      title: fullTitle,
      artist: "Madeline",
      album: "Madeline (Demos)",
      artwork: [
        { src: "/madeline/cover.jpg", sizes: "2048x2048", type: "image/jpeg" },
      ],
    });
    navigator.mediaSession.setActionHandler("play", () =>
      audioRef.current?.play().catch(() => {})
    );
    navigator.mediaSession.setActionHandler("pause", () =>
      audioRef.current?.pause()
    );
    navigator.mediaSession.setActionHandler("previoustrack", handlePrev);
    navigator.mediaSession.setActionHandler("nexttrack", handleNext);
  }, [currentTrack, handleNext, handlePrev]);

  // Spacebar play/pause + Escape closes modal
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && shareOpen) {
        setShareOpen(false);
        return;
      }
      const tag = (e.target as HTMLElement)?.tagName;
      if (
        e.code === "Space" &&
        !shareOpen &&
        !["INPUT", "TEXTAREA", "BUTTON", "A"].includes(tag)
      ) {
        e.preventDefault();
        togglePlay();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [shareOpen, togglePlay]);

  // Render QR code when share modal is open or URL changes
  useEffect(() => {
    if (!shareOpen || !qrCanvasRef.current) return;
    const target = shareUrl.trim() || window.location.href;
    QRCode.toCanvas(qrCanvasRef.current, target, {
      width: 220,
      margin: 2,
      errorCorrectionLevel: "M",
      color: {
        dark: "#14333d",
        light: "#ffffff",
      },
    }).catch(() => {});
  }, [shareOpen, shareUrl]);

  const openShare = () => {
    setShareUrl(window.location.href);
    setCanNativeShare(typeof navigator.share === "function");
    setShareOpen(true);
  };

  const handleCopy = async () => {
    const target = shareUrl.trim() || window.location.href;
    try {
      await navigator.clipboard.writeText(target);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback ignored
    }
  };

  const handleNativeShare = async () => {
    const target = shareUrl.trim() || window.location.href;
    try {
      await navigator.share({
        title: "Madeline (Demos)",
        text: "Escucha Madeline (Demos)",
        url: target,
      });
    } catch {
      // User cancelled
    }
  };

  const handleDownloadQR = async () => {
    const target = shareUrl.trim() || window.location.href;
    const qrSize = 760;
    const pad = 96;
    const footerHeight = 128;
    const width = qrSize + pad * 2;
    const height = qrSize + pad * 2 + footerHeight;

    const exportCanvas = document.createElement("canvas");
    exportCanvas.width = width;
    exportCanvas.height = height;
    const ctx = exportCanvas.getContext("2d");
    if (!ctx) return;

    // Cover-inspired teal card
    ctx.fillStyle = "#4da5bd";
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = "rgba(20, 51, 61, 0.08)";
    const bandW = width / 9;
    for (let i = 0; i < 9; i += 2) {
      ctx.fillRect(i * bandW, 0, bandW, height);
    }

    // White rounded container for crisp scannability
    const cardX = pad - 24;
    const cardY = pad - 24;
    const cardSize = qrSize + 48;
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.roundRect(cardX, cardY, cardSize, cardSize, 28);
    ctx.fill();

    const tempQr = document.createElement("canvas");
    await QRCode.toCanvas(tempQr, target, {
      width: qrSize,
      margin: 2,
      errorCorrectionLevel: "H",
      color: {
        dark: "#14333d",
        light: "#ffffff",
      },
    });
    ctx.drawImage(tempQr, pad, pad, qrSize, qrSize);

    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.font = '500 52px "Jost", -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.fillText("Madeline", width / 2, pad + qrSize + 84);
    ctx.fillStyle = "rgba(255, 255, 255, 0.86)";
    ctx.font = '300 28px "Jost", -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.fillText("(Demos)", width / 2, pad + qrSize + 122);

    const link = document.createElement("a");
    link.download = "madeline-demos-qr.png";
    link.href = exportCanvas.toDataURL("image/png");
    link.click();
  };

  const progress =
    duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <div
      className={cn(
        "min-h-dvh w-full bg-[#f5f9fa] text-[#14333d] selection:bg-[#4da5bd]/30 selection:text-[#14333d]",
        jost.className
      )}
      style={{
        backgroundImage:
          "repeating-linear-gradient(90deg, rgba(77,165,189,0.06) 0px, rgba(77,165,189,0.06) 72px, transparent 72px, transparent 144px)",
      }}
    >
      <main
        className={cn(
          "mx-auto max-w-[700px] px-4 pt-10 transition-[padding] sm:px-6 sm:pt-16",
          currentTrack ? "pb-48 sm:pb-32" : "pb-16"
        )}
      >
        {/* Hero */}
        <header className="mb-8 flex flex-col items-center gap-6 text-center sm:mb-10 sm:flex-row sm:gap-10 sm:text-left">
          <div className="relative aspect-square w-[min(224px,66vw)] shrink-0 overflow-hidden rounded-2xl shadow-[0_20px_44px_-18px_rgba(20,51,61,0.32)] sm:h-52 sm:w-52">
            <Image
              src="/madeline/cover.jpg"
              alt="Madeline (Demos) cover art"
              fill
              priority
              quality={90}
              sizes="(max-width: 640px) 224px, 208px"
              className="object-cover"
            />
          </div>

          <div className="w-full min-w-0 flex-1">
            <p className="mb-1.5 text-xs uppercase tracking-[0.16em] text-[#5a7b85]">
              7 demos · 25 min
            </p>
            <h1 className="text-4xl font-medium tracking-tight text-[#14333d] sm:text-5xl">
              Madeline
            </h1>
            <p className="mt-1 text-lg font-light tracking-[0.06em] text-[#5a7b85]">
              (Demos)
            </p>

            <div className="mt-6 flex flex-wrap justify-center gap-2.5 sm:justify-start sm:gap-3">
              <button
                type="button"
                onClick={togglePlay}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-[#14333d] px-6 py-2.5 text-sm font-medium text-white shadow-[0_8px_20px_-10px_rgba(20,51,61,0.55)] transition hover:bg-[#2c7489] active:scale-[0.98]"
              >
                {isPlaying ? <FaPause size={13} /> : <FaPlay size={13} />}
                <span>{isPlaying ? "Pausar" : "Reproducir"}</span>
              </button>

              <button
                type="button"
                onClick={openShare}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-[#14333d]/15 bg-white/80 px-5 py-2.5 text-sm font-medium text-[#14333d] backdrop-blur-sm transition hover:border-[#14333d]/30 hover:bg-white active:scale-[0.98]"
              >
                <FaShareNodes size={14} />
                <span>Compartir</span>
              </button>
            </div>
          </div>
        </header>

        {/* Tracklist */}
        <section
          aria-label="Lista de canciones"
          className="rounded-2xl border border-[#14333d]/10 bg-white/80 p-2 backdrop-blur-md"
        >
          <ol className="divide-y divide-[#14333d]/[0.07]">
            {TRACKS.map((track, index) => {
              const isActive = currentIndex === index;
              const isTrackPlaying = isActive && isPlaying;

              return (
                <li
                  key={track.number}
                  className={cn(
                    "group flex items-center gap-1 rounded-xl transition-colors",
                    isActive
                      ? "bg-[#4da5bd]/15"
                      : "hover:bg-[#4da5bd]/[0.08]"
                  )}
                >
                  <button
                    type="button"
                    onClick={() => handleRowClick(index)}
                    className="flex min-h-[52px] min-w-0 flex-1 items-center gap-3 px-2.5 py-3 text-left sm:gap-4 sm:px-3 sm:py-3.5"
                  >
                    <span className="grid h-6 w-6 shrink-0 place-items-center text-[#5a7b85]">
                      {isTrackPlaying ? (
                        <>
                          <span className="flex h-3 items-end gap-[2px] group-hover:hidden">
                            <span className="h-3 w-[2.5px] animate-pulse rounded-full bg-[#2c7489]" />
                            <span className="h-2 w-[2.5px] animate-pulse rounded-full bg-[#2c7489] [animation-delay:150ms]" />
                            <span className="h-3 w-[2.5px] animate-pulse rounded-full bg-[#2c7489] [animation-delay:300ms]" />
                          </span>
                          <FaPause
                            size={12}
                            className="hidden text-[#2c7489] group-hover:block"
                          />
                        </>
                      ) : isActive ? (
                        <FaPlay size={11} className="text-[#2c7489]" />
                      ) : (
                        <>
                          <span className="text-xs tabular-nums tracking-wider group-hover:hidden">
                            {track.number}
                          </span>
                          <FaPlay
                            size={11}
                            className="hidden text-[#2c7489] group-hover:block"
                          />
                        </>
                      )}
                    </span>

                    <span className="min-w-0 flex-1">
                      <span
                        className={cn(
                          "block truncate text-[15px]",
                          isActive
                            ? "font-medium text-[#2c7489]"
                            : "font-normal text-[#14333d]"
                        )}
                      >
                        {track.title}
                      </span>
                      {track.subtitle && (
                        <span className="block truncate text-xs font-light text-[#5a7b85]">
                          ({track.subtitle})
                        </span>
                      )}
                    </span>

                    <span className="shrink-0 text-xs tabular-nums text-[#5a7b85]">
                      {track.duration}
                    </span>
                  </button>

                  <a
                    href={track.src}
                    download={track.downloadName}
                    title={`Descargar ${track.title} (WAV)`}
                    aria-label={`Descargar ${track.title}`}
                    className="mr-1 grid h-10 w-10 shrink-0 place-items-center rounded-full text-[#5a7b85] transition hover:bg-[#14333d]/10 hover:text-[#14333d]"
                  >
                    <FaDownload size={14} />
                  </a>
                </li>
              );
            })}
          </ol>
        </section>

        {/* Footer navigation & lock */}
        <footer className="mt-10 flex flex-col gap-6 px-1 text-xs text-[#5a7b85]">
          <div className="flex items-center justify-between">
            <Link
              href="/"
              className="inline-flex items-center gap-2 transition hover:text-[#14333d]"
            >
              <FaArrowLeft size={12} />
              <span>Volver</span>
            </Link>

            <form action={lockAction}>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 transition hover:text-[#14333d]"
              >
                <FaLock size={11} />
                <span>Cerrar</span>
              </button>
            </form>
          </div>

          <p className="text-center text-xs font-light tracking-wide text-[#5a7b85]/80">
            Hecho con amor desde Puerto Ordaz, Venezuela
          </p>
        </footer>
      </main>

      {/* Sticky Minimalist Player */}
      {currentTrack && (
        <div className="fixed inset-x-0 bottom-0 z-30 px-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-2">
          <div className="mx-auto flex max-w-[700px] flex-col gap-2.5 rounded-2xl border border-[#14333d]/15 bg-white/95 px-3.5 py-3 shadow-[0_14px_36px_-14px_rgba(20,51,61,0.28)] backdrop-blur-md sm:flex-row sm:items-center sm:gap-4 sm:px-4">
            <div className="flex min-w-0 items-center justify-between gap-3 sm:w-44 sm:shrink-0">
              <div className="flex min-w-0 items-center gap-2.5">
                <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg">
                  <Image
                    src="/madeline/cover.jpg"
                    alt=""
                    fill
                    sizes="40px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-[#14333d]">
                    {currentTrack.title}
                  </p>
                  <p className="truncate text-[11px] text-[#5a7b85]">
                    Madeline (Demos)
                  </p>
                </div>
              </div>

              <a
                href={currentTrack.src}
                download={currentTrack.downloadName}
                title={`Descargar ${currentTrack.title} (WAV)`}
                aria-label={`Descargar ${currentTrack.title}`}
                className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-[#5a7b85] transition hover:bg-[#14333d]/10 hover:text-[#14333d] sm:hidden"
              >
                <FaDownload size={13} />
              </a>
            </div>

            <div className="flex min-w-0 flex-1 flex-col items-center gap-1.5">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Canción anterior"
                  className="grid h-8 w-8 place-items-center rounded-full text-[#14333d] transition hover:bg-[#14333d]/10"
                >
                  <FaBackwardStep size={14} />
                </button>

                <button
                  type="button"
                  onClick={togglePlay}
                  aria-label={isPlaying ? "Pausar" : "Reproducir"}
                  className="grid h-9 w-9 place-items-center rounded-full bg-[#14333d] text-white transition hover:bg-[#2c7489]"
                >
                  {isPlaying ? <FaPause size={13} /> : <FaPlay size={13} />}
                </button>

                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Siguiente canción"
                  className="grid h-8 w-8 place-items-center rounded-full text-[#14333d] transition hover:bg-[#14333d]/10"
                >
                  <FaForwardStep size={14} />
                </button>
              </div>

              <div className="flex w-full items-center gap-2">
                <span className="w-9 text-[11px] tabular-nums text-[#5a7b85]">
                  {formatTime(currentTime)}
                </span>
                <input
                  type="range"
                  min={0}
                  max={duration || 100}
                  step="any"
                  value={duration > 0 ? currentTime : 0}
                  onChange={(e) => {
                    const nextTime = Number(e.target.value);
                    if (audioRef.current) audioRef.current.currentTime = nextTime;
                    setCurrentTime(nextTime);
                  }}
                  aria-label="Progreso de reproducción"
                  className="h-1 flex-1 cursor-pointer appearance-none rounded-full bg-[#14333d]/15 accent-[#2c7489]"
                  style={{
                    background: `linear-gradient(to right, #2c7489 0%, #2c7489 ${progress}%, rgba(20,51,61,0.14) ${progress}%, rgba(20,51,61,0.14) 100%)`,
                  }}
                />
                <span className="w-9 text-right text-[11px] tabular-nums text-[#5a7b85]">
                  {duration > 0 ? formatTime(duration) : currentTrack.duration}
                </span>
              </div>
            </div>

            <a
              href={currentTrack.src}
              download={currentTrack.downloadName}
              title={`Descargar ${currentTrack.title} (WAV)`}
              aria-label={`Descargar ${currentTrack.title}`}
              className="hidden h-9 w-9 shrink-0 place-items-center rounded-full text-[#5a7b85] transition hover:bg-[#14333d]/10 hover:text-[#14333d] sm:grid"
            >
              <FaDownload size={14} />
            </a>
          </div>
        </div>
      )}

      {/* Share Modal with Downloadable QR Code */}
      {shareOpen && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-[#14333d]/45 p-4 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShareOpen(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="share-modal-title"
            className="max-h-[90dvh] w-full max-w-sm overflow-y-auto rounded-2xl border border-[#14333d]/10 bg-white p-5 shadow-2xl sm:p-6"
          >
            <div className="mb-4 flex items-center justify-between">
              <h2
                id="share-modal-title"
                className="text-base font-medium text-[#14333d]"
              >
                Compartir Madeline (Demos)
              </h2>
              <button
                type="button"
                onClick={() => setShareOpen(false)}
                aria-label="Cerrar"
                className="grid h-9 w-9 place-items-center rounded-full text-[#5a7b85] transition hover:bg-[#14333d]/10 hover:text-[#14333d]"
              >
                <FaXmark size={16} />
              </button>
            </div>

            <div className="mb-4 flex flex-col items-center rounded-xl border border-[#4da5bd]/25 bg-gradient-to-b from-[#4da5bd]/15 to-[#4da5bd]/5 p-4 sm:p-5">
              <canvas
                ref={qrCanvasRef}
                width={220}
                height={220}
                aria-label="Código QR de Madeline (Demos)"
                className="h-auto w-[min(220px,62vw)] rounded-lg bg-white shadow-sm"
              />
              <p className="mt-2.5 text-[11px] uppercase tracking-[0.12em] text-[#5a7b85]">
                Escanea para escuchar
              </p>
            </div>

            <div className="mb-3 flex gap-2">
              <input
                type="url"
                value={shareUrl}
                onChange={(e) => setShareUrl(e.target.value)}
                aria-label="Enlace para compartir"
                spellCheck={false}
                className="min-w-0 flex-1 rounded-full border border-[#14333d]/15 bg-[#f5f9fa] px-3.5 py-2 text-base text-[#14333d] outline-none focus:border-[#4da5bd] sm:text-xs"
              />
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-full border border-[#14333d]/15 bg-white px-4 py-2 text-xs font-medium text-[#14333d] transition hover:border-[#14333d]/30"
              >
                {copied ? <FaCheck size={12} /> : null}
                <span>{copied ? "Copiado" : "Copiar"}</span>
              </button>
            </div>

            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={handleDownloadQR}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#14333d] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#2c7489]"
              >
                <FaDownload size={13} />
                <span>Descargar QR (PNG)</span>
              </button>

              {canNativeShare && (
                <button
                  type="button"
                  onClick={handleNativeShare}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#14333d]/15 bg-white px-4 py-2.5 text-sm font-medium text-[#14333d] transition hover:border-[#14333d]/30"
                >
                  <FaShareNodes size={13} />
                  <span>Compartir vía…</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      <audio
        ref={audioRef}
        preload="metadata"
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
        onEnded={() => {
          if (currentIndex !== null && currentIndex < TRACKS.length - 1) {
            loadTrack(currentIndex + 1, true);
          } else {
            setIsPlaying(false);
          }
        }}
      />
    </div>
  );
}
