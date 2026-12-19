"use client";

import { useRef, type ReactNode } from "react";
import { gsap, MQ, useGSAP } from "@/lib/gsap";

export function Magnetic({ children, strength = 0.3 }: { children: ReactNode; strength?: number }) {
  const ref = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add(`${MQ.motion} and (hover: hover) and (pointer: fine)`, () => {
        const toX = gsap.quickTo(el, "x", { duration: 0.7, ease: "elastic.out(1, 0.45)" });
        const toY = gsap.quickTo(el, "y", { duration: 0.7, ease: "elastic.out(1, 0.45)" });
        const move = (event: PointerEvent) => {
          const box = el.getBoundingClientRect();
          toX((event.clientX - (box.left + box.width / 2)) * strength);
          toY((event.clientY - (box.top + box.height / 2)) * strength);
        };
        const reset = () => {
          toX(0);
          toY(0);
        };
        el.addEventListener("pointermove", move);
        el.addEventListener("pointerleave", reset);
        return () => {
          el.removeEventListener("pointermove", move);
          el.removeEventListener("pointerleave", reset);
        };
      });
    },
    { scope: ref },
  );

  return (
    <span ref={ref} className="inline-flex shrink-0">
      {children}
    </span>
  );
}
