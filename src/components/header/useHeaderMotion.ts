"use client";

import type { RefObject } from "react";
import { CARD } from "@/data/card";
import { CATALOG } from "@/data/catalog";
import { FERMENTATION } from "@/data/fermentation";
import { HERO } from "@/data/hero";
import { TEAMS_SECTION } from "@/data/teams";
import { THEMES } from "@/data/themes";
import { isInDarkSpan } from "@/lib/dark-span";
import { gsap, MQ, ScrollTrigger, useGSAP } from "@/lib/gsap";

const HERO_LIGHT_AT = 0.79;
const HERO_ROW_AT = 0.82;
const HERO_MARGIN = 40;
const DIRECTION_TOLERANCE = 2;
const PROBE_Y = 40;
const STAGES_CLEARANCE = 170;

const FOOTER = "rodape";
const SECTIONS = [HERO.id, TEAMS_SECTION.id, FERMENTATION.id, CATALOG.id, CARD.id];
const DARK_SECTIONS = new Set<string>([CARD.id, FOOTER]);
const VEILS: Record<string, string> = {
  [CATALOG.id]: THEMES.cream.bg,
  [CARD.id]: THEMES.night.bg,
  [FOOTER]: THEMES.night.bg,
};

type Bounds = { id: string; top: number; bottom: number };

const { clamp } = gsap.utils;

export function useHeaderMotion(root: RefObject<HTMLElement | null>) {
  useGSAP(
    () => {
      const header = root.current;
      if (!header) return;
      const q = gsap.utils.selector(header);
      const veil = q(".header-veil")[0];
      const toned = q(".header-tone");
      const reduced = window.matchMedia(MQ.reduced).matches;

      let bounds: Bounds[] = [];
      let centers: number[] = [];
      let lastY = window.scrollY;
      let scrolledDown = false;
      let focused = false;

      const mark = (element: HTMLElement, key: string, value: string) => {
        if (element.dataset[key] !== value) element.dataset[key] = value;
      };

      const measure = () => {
        const y = window.scrollY;
        bounds = [
          ...SECTIONS.map((id) => document.getElementById(id)),
          document.querySelector("footer"),
        ]
          .filter((element) => element !== null)
          .map((element) => {
            const box = element.getBoundingClientRect();
            return { id: element.id || FOOTER, top: box.top + y, bottom: box.bottom + y };
          });
        centers = toned.map((element) => {
          const box = element.getBoundingClientRect();
          return box.left + box.width / 2;
        });
      };

      const update = () => {
        if (bounds.length <= SECTIONS.length) return;
        const y = window.scrollY;
        const delta = y - lastY;
        lastY = y;
        if (Math.abs(delta) > DIRECTION_TOLERANCE) scrolledDown = delta > 0;

        const [hero] = bounds;
        const travel = hero.bottom - hero.top - window.innerHeight;
        const heroProgress = reduced ? 1 : clamp(0, 1, y / Math.max(1, travel));
        const inHero = y < Math.max(0, travel) + HERO_MARGIN;
        if (inHero) scrolledDown = false;

        const section = bounds.findLast(({ top }) => top <= y + PROBE_Y) ?? hero;
        const dough = bounds.find(({ id }) => id === FERMENTATION.id);
        const doughLeft = dough ? dough.bottom - y : 0;
        const onStages = !reduced && doughLeft > 0 && doughLeft < STAGES_CLEARANCE;
        const heroClosed = inHero && heroProgress < HERO_ROW_AT;
        const shown = focused || (!heroClosed && !scrolledDown && !onStages);

        mark(header, "row", shown ? "shown" : "hidden");
        const cover = VEILS[section.id] ?? (reduced ? THEMES.gold.bg : undefined);
        const covered = shown && cover !== undefined && (!reduced || section.id !== HERO.id);
        if (cover && covered) veil.style.backgroundColor = cover;
        mark(veil, "on", String(covered));

        toned.forEach((element, index) => {
          const dark =
            section.id === HERO.id
              ? reduced || heroProgress < HERO_LIGHT_AT
              : DARK_SECTIONS.has(section.id) || isInDarkSpan(section.id, centers[index]);
          mark(element, "tone", dark ? "dark" : "light");
        });
      };

      const onFocusIn = (event: FocusEvent) => {
        focused = event.target instanceof HTMLElement && event.target.matches(":focus-visible");
      };
      const onFocusOut = () => {
        focused = false;
      };

      measure();
      update();
      const observer = new ResizeObserver(measure);
      observer.observe(document.body);
      observer.observe(header);
      ScrollTrigger.addEventListener("refresh", measure);
      gsap.ticker.add(update);
      header.addEventListener("focusin", onFocusIn);
      header.addEventListener("focusout", onFocusOut);

      return () => {
        observer.disconnect();
        ScrollTrigger.removeEventListener("refresh", measure);
        gsap.ticker.remove(update);
        header.removeEventListener("focusin", onFocusIn);
        header.removeEventListener("focusout", onFocusOut);
      };
    },
    { scope: root },
  );
}
