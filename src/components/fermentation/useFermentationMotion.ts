"use client";

import type { RefObject } from "react";
import { setDarkSpan } from "@/lib/dark-span";
import { gsap, MQ, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { glideTo } from "@/lib/scroll-lock";
import { createDoughCanvas, doughShape, type DoughCanvas } from "./dough-canvas";

const PUSH = { reach: 2.1, padding: 0.72, spread: 0.12, turn: 0.85 } as const;
const LETTER_SPRING = { stiffness: 210, damping: 19 } as const;
const POKE_SPRING = { stiffness: 150, damping: 11 } as const;
const LEAN_SPRING = { stiffness: 120, damping: 10 } as const;
const POKE_DEPTH = { hover: 0.28, press: 0.95 } as const;
const TAP_SECONDS = 0.16;
const OVEN_TOP_SHARE = 0.31;
const MAX_FRAME = 1 / 30;
const STAGE_STEPS = [0, 1, 3, 4] as const;

type Letter = {
  element: HTMLElement;
  x: number;
  y: number;
  size: number;
  dx: number;
  dy: number;
  vx: number;
  vy: number;
};
type Spring = { value: number; velocity: number };

const { clamp } = gsap.utils;

function pull(
  spring: Spring,
  target: number,
  { stiffness, damping }: { stiffness: number; damping: number },
  seconds: number,
) {
  spring.velocity += ((target - spring.value) * stiffness - spring.velocity * damping) * seconds;
  spring.value += spring.velocity * seconds;
}

export function useFermentationMotion(root: RefObject<HTMLElement | null>) {
  useGSAP(
    () => {
      const section = root.current;
      if (!section) return;
      const q = gsap.utils.selector(section);
      const one = <T extends Element>(selector: string) => q(selector)[0] as unknown as T;
      const frame = one<HTMLElement>(".dough-frame");
      const track = one<HTMLElement>(".dough-track");
      const canvas = one<HTMLCanvasElement>(".dough-canvas");
      const button = one<HTMLButtonElement>(".dough-poke");
      const shadow = one<HTMLElement>(".dough-shadow");
      const stageButtons = q(".dough-stage");
      const fallbacks = q(".dough-fallback");
      const mm = gsap.matchMedia();

      mm.add(MQ.motion, () => {
        const letters: Letter[] = q(".dough-letter").map((element) => ({
          element,
          x: 0,
          y: 0,
          size: 0,
          dx: 0,
          dy: 0,
          vx: 0,
          vy: 0,
        }));
        const setTrack = gsap.quickSetter(track, "x", "px");
        const poke = { x: 0, y: 0.3, target: 0, depth: { value: 0, velocity: 0 } };
        const lean: Spring = { value: 0, velocity: 0 };
        let painter: DoughCanvas | null = null;
        let disposed = false;
        let visible = false;
        let pressed = false;
        let current = -1;
        let progress = 0;
        let lastX = 0;
        let size = { width: 0, unit: 0, floor: 0, travel: 0 };
        let marks: number[] = [];
        let ovenTop = { from: 0, to: 0 };

        const measure = () => {
          if (!frame.clientWidth) return;
          setTrack(0);
          letters.forEach(({ element }) => {
            element.style.transform = "";
          });
          const origin = frame.getBoundingClientRect();
          const middle = origin.width / 2;
          const span = (selector: string) => {
            const box = one<HTMLElement>(selector).getBoundingClientRect();
            return { start: box.left - origin.left, end: box.right - origin.left };
          };
          size = {
            width: origin.width,
            unit: button.offsetWidth,
            floor: button.offsetTop + button.offsetHeight,
            travel: track.scrollWidth - origin.width,
          };
          letters.forEach((letter) => {
            const box = letter.element.getBoundingClientRect();
            letter.x = box.left - origin.left + box.width / 2;
            letter.y = box.top - origin.top + box.height / 2;
            letter.size = parseFloat(getComputedStyle(letter.element).fontSize);
          });
          const title = span(".dough-title");
          const quote = span(".dough-quote");
          const oven = span(".dough-oven");
          const ovenMiddle = (oven.start + oven.end) / 2;
          const ovenReach = ((oven.end - oven.start) / 2) * OVEN_TOP_SHARE;
          ovenTop = { from: ovenMiddle - ovenReach, to: ovenMiddle + ovenReach };
          marks = [
            title.start + (title.end - title.start) * 0.22,
            quote.start,
            quote.end - origin.width * 0.1,
            oven.start + origin.width * 0.45,
            oven.start + (oven.end - oven.start) * 0.62,
            oven.end - origin.width * 0.15,
          ].map((value) => value - middle);
          painter?.resize();
          apply();
        };

        const stepAt = (x: number) => {
          const values = [0, 1, 1.02, 2, 3, 4];
          for (let index = 1; index < marks.length; index++) {
            if (x > marks[index]) continue;
            const share = clamp(0, 1, (x - marks[index - 1]) / (marks[index] - marks[index - 1]));
            return values[index - 1] + (values[index] - values[index - 1]) * share;
          }
          return 4;
        };

        const heatAt = (x: number) =>
          clamp(0, 1, (x - marks[3]) / (size.width * 0.4)) *
          clamp(0, 1, (marks[5] + size.width * 0.25 - x) / (size.width * 0.4));

        const apply = () => {
          const shift = progress * size.travel;
          setTrack(-shift);
          setDarkSpan(section.id, { from: ovenTop.from - shift, to: ovenTop.to - shift });
          const step = stepAt(progress * size.travel);
          const next = step < 0.5 ? 0 : step < 2 ? 1 : step < 3.98 ? 2 : 3;
          if (next === current) return;
          current = next;
          stageButtons.forEach((stage, index) => {
            if (index === current) stage.setAttribute("aria-current", "step");
            else stage.removeAttribute("aria-current");
          });
          if (!painter) showFallback();
        };

        const showFallback = () => {
          fallbacks.forEach((image, index) => {
            image.style.opacity = !painter && index === current ? "1" : "0";
          });
        };

        const pushLetters = (x: number, step: number, breath: number, seconds: number) => {
          const shape = doughShape(step, breath);
          const centerX = size.width / 2;
          const crown = size.floor - shape.height * size.unit;
          const half = (shape.width / 2) * size.unit;
          for (const letter of letters) {
            const left = letter.x - x;
            const outside = left < -size.width * 0.3 || left > size.width * 1.3;
            const reach = half * PUSH.reach + letter.size * 0.5;
            const near = clamp(-1, 1, (left - centerX) / reach);
            const rise = Math.max(0, letter.y - (crown - letter.size * PUSH.padding));
            const targetX = Math.sin(near * Math.PI) * rise * PUSH.spread;
            const targetY = (-rise * (1 + Math.cos(near * Math.PI))) / 2;
            if (outside) {
              letter.dx = targetX;
              letter.dy = targetY;
              letter.vx = 0;
              letter.vy = 0;
              continue;
            }
            const { stiffness, damping } = LETTER_SPRING;
            letter.vx += ((targetX - letter.dx) * stiffness - letter.vx * damping) * seconds;
            letter.vy += ((targetY - letter.dy) * stiffness - letter.vy * damping) * seconds;
            letter.dx += letter.vx * seconds;
            letter.dy += letter.vy * seconds;
            const slope = (Math.sin(near * Math.PI) * rise * Math.PI) / (2 * reach);
            const turn = Math.atan(slope) * PUSH.turn * (180 / Math.PI);
            letter.element.style.transform = `translate3d(${letter.dx.toFixed(1)}px,${letter.dy.toFixed(1)}px,0) rotate(${turn.toFixed(2)}deg)`;
          }
        };

        const tick = (now: number, delta: number) => {
          if (!visible || !size.unit) return;
          const seconds = Math.min(delta / 1000, MAX_FRAME);
          const x = progress * size.travel;
          const step = stepAt(x);
          const alive = 1 - clamp(0, 1, (step - 1.4) / 0.4);
          const breath = Math.sin(now * 1.6) * alive;
          const speed = seconds ? (x - lastX) / seconds / size.unit : 0;
          lastX = x;
          pull(
            lean,
            clamp(-0.16, 0.16, speed * -0.035) * (0.25 + alive * 0.75),
            LEAN_SPRING,
            seconds,
          );
          pull(poke.depth, poke.target * (0.3 + alive * 0.7), POKE_SPRING, seconds);
          pushLetters(x, step, breath, seconds);

          const shape = doughShape(step, breath);
          const spread = shape.width * (1 - shape.lift * 0.8);
          shadow.style.transform = `scaleX(${spread.toFixed(3)})`;
          shadow.style.opacity = (1 - shape.lift * 1.6).toFixed(3);
          painter?.draw({
            step,
            heat: heatAt(x) * 0.7,
            lean: lean.value,
            breath,
            poke: { x: poke.x, y: poke.y, amount: poke.depth.value },
          });
        };

        const aim = (event: PointerEvent) => {
          const box = button.getBoundingClientRect();
          const shape = doughShape(stepAt(progress * size.travel), 0);
          poke.x = clamp(
            -shape.width / 2,
            shape.width / 2,
            (event.clientX - box.left - box.width / 2) / size.unit,
          );
          poke.y = clamp(0.05, shape.height, (box.bottom - event.clientY) / size.unit);
          return (
            Math.abs(event.clientX - box.left - box.width / 2) < (shape.width / 2) * size.unit &&
            box.bottom - event.clientY < shape.height * size.unit
          );
        };
        const release = gsap.delayedCall(TAP_SECONDS, () => (poke.target = 0)).pause();
        const onMove = (event: PointerEvent) => {
          const inside = aim(event);
          if (pressed) poke.target = POKE_DEPTH.press;
          else if (event.pointerType === "mouse") poke.target = inside ? POKE_DEPTH.hover : 0;
        };
        const onDown = (event: PointerEvent) => {
          if (event.button !== 0) return;
          aim(event);
          pressed = true;
          release.pause();
          poke.target = POKE_DEPTH.press;
        };
        const onUp = () => {
          if (!pressed) return;
          pressed = false;
          release.restart(true);
        };
        const onLeave = () => {
          pressed = false;
          poke.target = 0;
        };
        const onClick = (event: MouseEvent) => {
          if (event.detail !== 0) return;
          const shape = doughShape(stepAt(progress * size.travel), 0);
          poke.x = 0;
          poke.y = shape.height * 0.62;
          poke.target = POKE_DEPTH.press;
          release.restart(true);
        };

        const trigger = ScrollTrigger.create({
          trigger: section,
          start: "top top",
          end: "bottom bottom",
          onUpdate: (self) => {
            progress = self.progress;
            apply();
          },
          onRefresh: (self) => {
            progress = self.progress;
            apply();
          },
        });

        const goTo = stageButtons.map((stage, index) => {
          const go = () => {
            const wanted = STAGE_STEPS[index];
            const x = index === 0 ? 0 : index === 3 ? size.travel : marks[wanted === 1 ? 1 : 4];
            const share = clamp(0, 1, x / size.travel);
            glideTo(trigger.start + (trigger.end - trigger.start) * share, 1.6);
          };
          stage.addEventListener("click", go);
          return () => stage.removeEventListener("click", go);
        });

        const embers = gsap.timeline({ paused: true });
        q(".dough-ember").forEach((ember, index) => {
          const duration = 3.2 + (index % 5) * 0.7;
          embers.add(
            gsap
              .timeline({ repeat: -1 })
              .fromTo(
                ember,
                { y: 0, x: 0 },
                {
                  y: () => -frame.clientHeight * (0.5 + (index % 4) * 0.12),
                  x: (index % 2 ? 1 : -1) * (18 + (index % 3) * 16),
                  duration,
                  ease: "none",
                },
                0,
              )
              .fromTo(
                ember,
                { opacity: 0 },
                { opacity: 0.9, duration: duration * 0.25, ease: "none" },
                0,
              )
              .to(ember, { opacity: 0, duration: duration * 0.5, ease: "none" }, duration * 0.5),
            (index % 7) * 0.45,
          );
        });

        ScrollTrigger.create({
          trigger: section,
          start: "top bottom",
          end: "bottom top",
          onToggle: (self) => {
            visible = self.isActive;
            if (visible) embers.play();
            else embers.pause();
          },
        });

        const observer = new ResizeObserver(measure);
        observer.observe(frame);
        observer.observe(track);
        measure();
        showFallback();
        gsap.ticker.add(tick);
        button.addEventListener("pointermove", onMove);
        button.addEventListener("pointerdown", onDown);
        button.addEventListener("pointerup", onUp);
        button.addEventListener("pointercancel", onLeave);
        button.addEventListener("pointerleave", onLeave);
        button.addEventListener("click", onClick);

        createDoughCanvas(canvas, () => !disposed)
          .catch(() => null)
          .then((created) => {
            if (disposed) {
              created?.destroy();
              return;
            }
            painter = created;
            painter?.resize();
            showFallback();
          });

        return () => {
          disposed = true;
          observer.disconnect();
          gsap.ticker.remove(tick);
          button.removeEventListener("pointermove", onMove);
          button.removeEventListener("pointerdown", onDown);
          button.removeEventListener("pointerup", onUp);
          button.removeEventListener("pointercancel", onLeave);
          button.removeEventListener("pointerleave", onLeave);
          button.removeEventListener("click", onClick);
          goTo.forEach((off) => off());
          letters.forEach(({ element }) => {
            element.style.transform = "";
          });
          painter?.destroy();
          setDarkSpan(section.id, null);
        };
      });
    },
    { scope: root },
  );
}
