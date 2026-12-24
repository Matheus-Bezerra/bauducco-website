"use client";

import Image from "next/image";
import { useRef } from "react";
import { Magnetic } from "@/components/Magnetic";
import { BRAND_LOGO, NAV } from "@/data/site";
import { useHeaderMotion } from "./useHeaderMotion";

const TONE =
  "text-chocolate transition-colors duration-300 data-[tone=dark]:text-cream focus-visible:outline-current";

export function SiteHeader() {
  const root = useRef<HTMLElement>(null);
  useHeaderMotion(root);

  return (
    <header
      ref={root}
      data-row="hidden"
      className="group/header pointer-events-none fixed inset-x-0 top-0 z-50"
    >
      <div
        aria-hidden="true"
        className="header-veil absolute inset-x-0 top-0 h-32 [mask-image:linear-gradient(black_45%,transparent)] opacity-0 transition-opacity duration-300 data-[on=true]:opacity-100"
      />
      <nav aria-label={NAV.label}>
        <div className="relative flex items-center justify-between px-(--gutter) pt-3 transition-[transform,opacity] duration-500 ease-out-expo group-data-[row=hidden]/header:-translate-y-6 group-data-[row=hidden]/header:opacity-0 dk:pt-5">
          <a
            href={NAV.homeHref}
            aria-label={NAV.home}
            data-tone="light"
            className={`header-tone group/logo pointer-events-auto relative inline-flex h-11 shrink-0 items-center rounded-sm group-data-[row=hidden]/header:pointer-events-none ${TONE}`}
          >
            <Image
              src={BRAND_LOGO.src}
              alt=""
              width={BRAND_LOGO.width}
              height={BRAND_LOGO.height}
              loading="eager"
              className="h-7 w-auto transition-opacity duration-300 group-data-[tone=dark]/logo:opacity-0 dk:h-10"
            />
            <Image
              src={BRAND_LOGO.src}
              alt=""
              width={BRAND_LOGO.width}
              height={BRAND_LOGO.height}
              loading="eager"
              className="absolute left-0 h-7 w-auto opacity-0 brightness-0 invert transition-opacity duration-300 group-data-[tone=dark]/logo:opacity-100 dk:h-10"
            />
          </a>
          <Magnetic>
            <a
              href={NAV.cta.href}
              data-tone="light"
              className={`header-tone group/cta pointer-events-auto relative inline-flex h-11 items-center rounded-sm text-sm font-semibold group-data-[row=hidden]/header:pointer-events-none dk:text-base ${TONE}`}
            >
              {NAV.cta.label}
              <span
                aria-hidden="true"
                className="absolute inset-x-0 bottom-2 h-0.5 origin-right rounded-pill bg-current transition-transform duration-500 ease-out-expo hover-mouse:group-hover/cta:scale-x-0"
              />
            </a>
          </Magnetic>
        </div>
      </nav>
    </header>
  );
}
