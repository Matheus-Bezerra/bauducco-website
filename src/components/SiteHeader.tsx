import Image from "next/image";
import { BRAND_LOGO, NAV } from "@/data/site";
import { ConceptNotice } from "./ConceptNotice";
import { Countdown } from "./Countdown";
import { FloatingNav } from "./FloatingNav";
import { Magnetic } from "./Magnetic";

export function SiteHeader() {
  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50">
      <ConceptNotice />
      <FloatingNav>
        <nav
          aria-label={NAV.label}
          className="pointer-events-auto mx-auto flex h-14 max-w-272 items-center gap-2 rounded-pill border border-chocolate/10 bg-cream pr-1.5 pl-3 text-chocolate shadow-[0_16px_36px_-20px_rgb(75_42_26/0.5)] min-[360px]:gap-3 min-[360px]:pl-4 dk:h-16 dk:gap-6 dk:pr-2 dk:pl-6"
        >
          <a href={NAV.homeHref} aria-label={NAV.home} className="shrink-0 rounded-sm">
            <Image
              src={BRAND_LOGO.src}
              alt=""
              width={BRAND_LOGO.width}
              height={BRAND_LOGO.height}
              loading="eager"
              className="h-6 w-auto min-[360px]:h-7 dk:h-9"
            />
          </a>
          <Countdown className="mx-auto" />
          <Magnetic>
            <a
              href={NAV.cta.href}
              className="inline-flex h-11 items-center rounded-pill bg-gold px-3.5 text-[13px] font-semibold text-chocolate transition-colors duration-300 min-[360px]:px-4 dk:h-12 dk:px-6 dk:text-sm hover-mouse:hover:bg-chocolate hover-mouse:hover:text-cream"
            >
              <span className="max-[400px]:hidden">{NAV.cta.label}</span>
              <span className="hidden max-[400px]:inline">{NAV.cta.short}</span>
            </a>
          </Magnetic>
        </nav>
      </FloatingNav>
    </header>
  );
}
