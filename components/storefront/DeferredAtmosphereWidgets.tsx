"use client";

import dynamic from "next/dynamic";

const CustomCursor = dynamic(
  () => import("./CustomCursor").then((mod) => mod.CustomCursor),
  { ssr: false }
);

const BackToTopYarn = dynamic(
  () => import("./BackToTopYarn").then((mod) => mod.BackToTopYarn),
  { ssr: false }
);

export function DeferredCursor() {
  return <CustomCursor />;
}

export function DeferredBackToTop() {
  return <BackToTopYarn />;
}
