"use client";

import { useEffect, useRef } from "react";
import { FOOTER } from "@/data/site";
import { gsap, MQ, useGSAP } from "@/lib/gsap";
import { cleanName, useGuest } from "@/lib/guest";
import { createSnowScene, lineHeight, measureSize } from "./snow-scene";

const GOLD = "#FDB71A";
const MAX_SHARE = 0.54;
const ONE_LINE = 9;

function greetingLines(name: string, narrow: boolean) {
  const [first, second] = FOOTER.greeting;
  const end = name ? "," : "";
  const lines = narrow ? [first, `${second}${end}`] : [`${first} ${second}${end}`];
  if (!name) return lines;
  const gap = name.indexOf(" ");
  if (!narrow || name.length <= ONE_LINE || gap < 0) return [...lines, name];
  return [...lines, name.slice(0, gap), name.slice(gap + 1)];
}

export function SnowGreeting() {
  const root = useRef<HTMLDivElement>(null);
  const { name } = useGuest();
  const guest = cleanName(name);
  const latest = useRef(guest);
  const refresh = useRef<(() => void) | null>(null);

  useGSAP(
    () => {
      const wrap = root.current;
      const footer = wrap?.closest("footer");
      const title = wrap?.querySelector("h2");
      const canvas = wrap?.querySelector("canvas");
      if (!wrap || !footer || !title || !canvas) return;
      const mm = gsap.matchMedia();

      mm.add({ motion: MQ.motion, reduced: MQ.reduced }, (context, contextSafe) => {
        if (!contextSafe) return;
        const reduced = Boolean(context.conditions?.reduced);
        const style = getComputedStyle(document.documentElement);
        const family = `${style.getPropertyValue("--font-fraunces")}, Georgia, serif`;
        const scene = createSnowScene(canvas, family, reduced);
        const show = { rise: reduced ? 1 : 0, second: reduced ? 1 : 0, growth: 0 };
        let alive = true;
        let ready = false;
        let visible = false;
        let stale = true;
        let entered = false;
        let pointer = { x: 0, y: 0, at: 0 };

        const arrange = () => {
          stale = false;
          const lines = greetingLines(latest.current, window.matchMedia(MQ.mobile).matches);
          const padding = parseFloat(getComputedStyle(wrap).paddingLeft);
          const inner = wrap.clientWidth - padding * 2;
          const max = (window.innerHeight * MAX_SHARE) / lines.length;
          const size = measureSize(lines, inner, family, max);
          title.style.height = `${size * lineHeight * lines.length + size * 0.06}px`;
          title.style.opacity = "0";
          scene.resize(footer.clientWidth, footer.clientHeight);
          scene.setLayout({
            lines: lines.map((text) => ({ text, color: GOLD })),
            size,
            top: title.getBoundingClientRect().top - footer.getBoundingClientRect().top,
          });
          if (reduced) scene.draw(0, 0, [], 0);
        };

        const tick = (time: number, delta: number) => {
          if (!visible || !ready) return;
          if (stale) arrange();
          scene.draw(
            time,
            Math.min(delta / 1000, 0.05),
            [show.rise, show.second, show.second],
            show.growth,
          );
        };

        const enter = contextSafe(() => {
          entered = true;
          gsap
            .timeline()
            .to(show, { rise: 1, duration: 1.2, ease: "expo.out" }, 0)
            .to(show, { second: 1, duration: 1.2, ease: "expo.out" }, 0.14)
            .to(show, { growth: 1, duration: 0.6, ease: "none" }, 0.9);
        });

        const onMove = (event: PointerEvent) => {
          if (!ready || show.growth === 0) return;
          const box = footer.getBoundingClientRect();
          const next = {
            x: event.clientX - box.left,
            y: event.clientY - box.top,
            at: event.timeStamp,
          };
          const elapsed = (next.at - pointer.at) / 1000;
          if (elapsed > 0 && elapsed < 0.2) {
            scene.blow(
              next.x,
              next.y,
              (next.x - pointer.x) / elapsed,
              (next.y - pointer.y) / elapsed,
            );
          }
          pointer = next;
        };
        const onDown = (event: PointerEvent) => {
          if (event.pointerType === "mouse" || !ready || show.growth === 0) return;
          const box = footer.getBoundingClientRect();
          scene.blow(event.clientX - box.left, event.clientY - box.top, 0, -500);
        };

        const invalidate = () => {
          stale = true;
          if (reduced && ready) arrange();
        };
        const observer = new ResizeObserver(invalidate);
        const sight = new IntersectionObserver(
          (entries) => {
            entries.forEach(({ target, isIntersecting }) => {
              if (target === footer) visible = isIntersecting;
              else if (isIntersecting && !entered) enter();
            });
          },
          { rootMargin: "0px 0px -8% 0px" },
        );

        const start = contextSafe(() => {
          ready = true;
          observer.observe(footer);
          arrange();
          if (reduced) return;
          sight.observe(footer);
          sight.observe(title);
          gsap.ticker.add(tick);
          footer.addEventListener("pointermove", onMove);
          footer.addEventListener("pointerdown", onDown);
        });

        refresh.current = invalidate;
        void document.fonts.load(`900 100px ${family}`).then(() => {
          if (alive) start();
        });

        return () => {
          alive = false;
          refresh.current = null;
          observer.disconnect();
          sight.disconnect();
          gsap.ticker.remove(tick);
          footer.removeEventListener("pointermove", onMove);
          footer.removeEventListener("pointerdown", onDown);
          title.style.opacity = "";
          title.style.height = "";
        };
      });
    },
    { scope: root },
  );

  useEffect(() => {
    latest.current = guest;
    refresh.current?.();
  }, [guest]);

  return (
    <div ref={root} className="px-(--gutter)">
      <canvas aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 size-full" />
      <h2 className="overflow-hidden text-center font-display text-[clamp(4rem,17vw,16rem)] leading-none font-black">
        {FOOTER.greeting.join(" ")}
        {guest && `, ${guest}`}
      </h2>
    </div>
  );
}
