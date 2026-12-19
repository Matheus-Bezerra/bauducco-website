"use client";

import { useRef, type ReactNode } from "react";
import { gsap, MQ, ScrollTrigger, useGSAP } from "@/lib/gsap";

const REVEAL_ZONE = 120;

export function FloatingNav({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const wrap = ref.current;
      const pill = wrap?.firstElementChild;
      if (!wrap || !(pill instanceof HTMLElement)) return;

      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        gsap.fromTo(
          pill,
          { clipPath: "inset(0% 46% 0% 46% round 999px)", opacity: 0 },
          {
            clipPath: "inset(0% 0% 0% 0% round 999px)",
            opacity: 1,
            duration: 1.2,
            delay: 0.2,
            ease: "expo.out",
            clearProps: "clipPath,opacity",
          },
        );
        gsap.from(pill.children, {
          opacity: 0,
          y: 10,
          duration: 0.8,
          delay: 0.55,
          stagger: 0.09,
          ease: "expo.out",
          clearProps: "opacity,transform",
        });

        let hidden = false;
        const setHidden = (next: boolean) => {
          if (next === hidden) return;
          hidden = next;
          gsap.to(wrap, {
            yPercent: next ? -140 : 0,
            duration: next ? 0.45 : 0.7,
            ease: next ? "power2.in" : "expo.out",
            overwrite: true,
          });
        };

        const trigger = ScrollTrigger.create({
          start: 0,
          end: "max",
          onUpdate: (self) => {
            const keep = wrap.contains(document.activeElement) || self.scroll() < REVEAL_ZONE;
            setHidden(!keep && self.direction === 1);
          },
        });
        const reveal = () => setHidden(false);
        wrap.addEventListener("focusin", reveal);

        return () => {
          trigger.kill();
          wrap.removeEventListener("focusin", reveal);
        };
      });
    },
    { scope: ref },
  );

  return (
    <div ref={ref} className="pointer-events-none px-3 pt-3 dk:px-(--gutter) dk:pt-4">
      {children}
    </div>
  );
}
