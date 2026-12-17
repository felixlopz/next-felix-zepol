import type { Metadata } from "next";
import React from "react";
import { cookies } from "next/headers";
import { lock } from "./actions";
import { COOKIE_NAME } from "./constants";
import MadelineDemos from "./MadelineDemos";
import PasswordGate from "./PasswordGate";

export const metadata: Metadata = {
  title: "Madeline (Demos)",
  description: "Madeline (Demos) — Escucha y descarga.",
  robots: { index: false, follow: false },
  openGraph: {
    title: "Madeline (Demos)",
    description: "7 demos · Escucha y descarga.",
    images: ["/madeline/cover.jpg"],
  },
};

const MadelinePage = async () => {
  const cookieStore = await cookies();

  if (cookieStore.get(COOKIE_NAME)?.value !== "1") {
    return <PasswordGate />;
  }

  return <MadelineDemos lockAction={lock} />;
};

export default MadelinePage;
