"use client";

import Image from "next/image";
import Link from "next/link";
import React, { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { FaArrowLeft, FaLock } from "react-icons/fa6";
import { jost } from "../fonts";
import { cn } from "../utils";
import { unlock } from "./actions";

const SubmitButton = () => {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="w-full rounded-full bg-[#14333d] px-6 py-3 text-sm font-medium tracking-wide text-white shadow-[0_8px_20px_-10px_rgba(20,51,61,0.55)] transition hover:bg-[#2c7489] active:scale-[0.98] disabled:opacity-50"
    >
      {pending ? "Abriendo..." : "Entrar"}
    </button>
  );
};

const PasswordGate = () => {
  const [error, formAction] = useActionState(unlock, null);

  return (
    <div
      className={cn(
        "flex min-h-dvh w-full flex-col items-center justify-center bg-[#f5f9fa] px-4 py-10 text-[#14333d] selection:bg-[#4da5bd]/30 selection:text-[#14333d] sm:px-5 sm:py-12",
        jost.className
      )}
      style={{
        backgroundImage:
          "repeating-linear-gradient(90deg, rgba(77,165,189,0.06) 0px, rgba(77,165,189,0.06) 72px, transparent 72px, transparent 144px)",
      }}
    >
      <main className="flex w-full max-w-[360px] flex-col items-center rounded-2xl border border-[#14333d]/10 bg-white/80 px-5 py-8 text-center shadow-[0_20px_50px_-24px_rgba(20,51,61,0.22)] backdrop-blur-md sm:px-7 sm:py-9">
        <div className="relative mb-6 h-28 w-28 overflow-hidden rounded-2xl shadow-[0_14px_30px_-12px_rgba(20,51,61,0.35)]">
          <Image
            src="/madeline/cover.jpg"
            alt="Madeline (Demos)"
            fill
            priority
            sizes="112px"
            className="scale-105 object-cover blur-[2px] brightness-95"
          />
          <div className="absolute inset-0 flex items-center justify-center bg-[#14333d]/25">
            <span className="grid h-11 w-11 place-items-center rounded-full bg-white/90 text-[#14333d] shadow-sm backdrop-blur-sm">
              <FaLock size={16} />
            </span>
          </div>
        </div>

        <h1 className="text-3xl font-medium tracking-tight text-[#14333d]">
          Madeline
        </h1>
        <p className="mt-0.5 text-sm font-light tracking-[0.08em] text-[#5a7b85]">
          (Demos)
        </p>

        <p className="mt-5 mb-5 text-sm text-[#5a7b85]">
          ¿Cuál es tu sabor de Flips favorito?
        </p>

        <form action={formAction} className="flex w-full flex-col gap-3">
          <input
            type="password"
            name="answer"
            autoComplete="off"
            autoFocus
            aria-label="¿Cuál es tu sabor de Flips favorito?"
            placeholder="Tu respuesta"
            className="w-full rounded-full border border-[#14333d]/15 bg-[#f5f9fa] px-4 py-3 text-center text-base text-[#14333d] placeholder:text-[#5a7b85]/60 outline-none transition focus:border-[#4da5bd] focus:bg-white focus:ring-2 focus:ring-[#4da5bd]/20 sm:text-sm"
          />
          <SubmitButton />
          {error ? (
            <p role="alert" className="mt-1 text-center text-xs text-rose-600">
              {error}
            </p>
          ) : null}
        </form>

        <Link
          href="/"
          className="mt-7 inline-flex items-center gap-2 text-xs text-[#5a7b85] transition hover:text-[#14333d]"
        >
          <FaArrowLeft size={11} />
          <span>Volver</span>
        </Link>
      </main>
    </div>
  );
};

export default PasswordGate;
