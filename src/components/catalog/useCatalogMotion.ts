"use client";

import type { RefObject } from "react";
import { gsap, MQ, useGSAP } from "@/lib/gsap";

const TILT = { x: 10, y: 16 } as const;
const LIFT = 14;

export function useCatalogMotion(root: RefObject<HTMLElement | null>) {
  useGSAP(
    () => {
      const section = root.current;
      if (!section) return;
      const q = gsap.utils.selector(section);
      const mm = gsap.matchMedia();

      mm.add(MQ.motion, () => {
        gsap.fromTo(
          ".catalog-word",
          { yPercent: 115 },
          {
            yPercent: 0,
            duration: 0.9,
            stagger: 0.06,
            ease: "expo.out",
            scrollTrigger: { trigger: ".catalog-title", start: "top 82%", once: true },
          },
        );
        gsap
          .timeline({ scrollTrigger: { trigger: ".catalog-table", start: "top 72%", once: true } })
          .fromTo(
            ".catalog-drop",
            { y: -90, autoAlpha: 0 },
            {
              y: 0,
              autoAlpha: 1,
              duration: 0.75,
              ease: "bounce.out",
              stagger: { each: 0.07, from: "center" },
            },
            0,
          )
          .fromTo(
            ".catalog-name",
            { opacity: 0 },
            { opacity: 1, duration: 0.5, stagger: { each: 0.05, from: "center" } },
            0.5,
          );
      });

      mm.add(`${MQ.motion} and (hover: hover) and (pointer: fine)`, () => {
        const links = q(".catalog-link") as HTMLElement[];
        const offs = links.map((link) => {
          const art = link.querySelector(".catalog-art");
          const shadow = link.querySelector(".catalog-shadow");
          const spin = { duration: 0.5, ease: "power3.out" };
          const turnX = gsap.quickTo(art, "rotationX", spin);
          const turnY = gsap.quickTo(art, "rotationY", spin);
          const lift = gsap.quickTo(art, "y", spin);
          const fade = gsap.quickTo(shadow, "opacity", spin);
          const move = (event: PointerEvent) => {
            const box = link.getBoundingClientRect();
            turnY(((event.clientX - box.left) / box.width - 0.5) * TILT.y);
            turnX((0.5 - (event.clientY - box.top) / box.height) * TILT.x);
            lift(-LIFT);
            fade(0.45);
          };
          const leave = () => {
            turnX(0);
            turnY(0);
            lift(0);
            fade(1);
          };
          link.addEventListener("pointermove", move);
          link.addEventListener("pointerleave", leave);
          return () => {
            link.removeEventListener("pointermove", move);
            link.removeEventListener("pointerleave", leave);
          };
        });
        return () => offs.forEach((off) => off());
      });
    },
    { scope: root },
  );
}
