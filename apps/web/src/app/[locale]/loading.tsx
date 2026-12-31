"use client";

import Image from "next/image";
import { usePathname } from "next/navigation";
import { globalStateCopy } from "@/lib/global-state-copy";
import { localeFromPathname } from "@/lib/locale-from-pathname";

export default function Loading() {
  const locale = localeFromPathname(usePathname());
  const copy = globalStateCopy[locale].loading;

  return (
    <section
      aria-busy="true"
      aria-live="polite"
      className="global-preloader"
      data-global-state="loading"
      role="status"
    >
      <div className="global-preloader__statue" aria-hidden="true">
        <Image alt="" height={1475} priority src="/agent-hero/stone.webp" unoptimized width={1000} />
        <Image alt="" className="global-preloader__glass" height={1475} priority src="/agent-hero/glass.webp" unoptimized width={1000} />
        <span className="global-preloader__scan" />
      </div>
      <div className="global-preloader__mark" aria-hidden="true">
        <span>Agent Skills</span>
      </div>
      <div className="global-preloader__body">
        <h1>{copy.title}</h1>
        <p>{copy.summary}</p>
      </div>
    </section>
  );
}
