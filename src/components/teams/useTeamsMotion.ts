"use client";

import type { RefObject } from "react";
import { createPath, createRibbonPainter } from "@/components/hero/ribbon";
import { HERO_ART } from "@/data/hero-art.generated";
import { TEAMS } from "@/data/teams";
import type { TeamId } from "@/data/types";
import { setDarkSpan } from "@/lib/dark-span";
import { gsap, MQ, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { setGuest } from "@/lib/guest";
import { createRibbonChain, type Grip } from "./ribbon-chain";

const WIN_AT = 0.7;
const KEY_STEP = 0.05;
const DRAG_TOLERANCE = 6;
const HINT_RETURN = 3;
const ALMOST = { from: 0.05, to: 0.14 } as const;
const EDGE_SAMPLES = 24;
const DEPTH_SHIFT = { 1: 0.02, 2: 0.045, 3: 0.09 } as const;
const GRIPS = {
  drag: { stiffness: 900, damping: 52 },
  rest: { stiffness: 190, damping: 17 },
  sweep: { stiffness: 62, damping: 13 },
} as const satisfies Record<string, Grip>;
const RESULT_POSE = {
  desktop: { x: 0.12, y: -0.02, scale: 0.84 },
  mobile: { x: -0.13, y: -0.1, scale: 0.7 },
} as const;

type Phase = "waiting" | "entering" | "playing" | "won";

export function useTeamsMotion(root: RefObject<HTMLElement | null>) {
  useGSAP(
    () => {
      const section = root.current;
      if (!section) return;
      const q = gsap.utils.selector(section);
      const one = <T extends Element>(selector: string) => q(selector)[0] as unknown as T;
      const frame = one<HTMLElement>(".team-frame");
      const top = one<HTMLElement>(".team-layer-chocottone");
      const handle = one<HTMLElement>(".team-handle");
      const canvas = one<HTMLCanvasElement>(".team-ribbon");
      const mm = gsap.matchMedia();

      mm.add({ motion: MQ.motion, reduced: MQ.reduced }, (context, contextSafe) => {
        if (!contextSafe) return;
        const reduced = Boolean(context.conditions?.reduced);
        const safe = <Args extends unknown[]>(callback: (...args: Args) => void) =>
          contextSafe(callback) as (...args: Args) => void;
        const { random, clamp } = gsap.utils;
        const time = (seconds: number) => (reduced ? 0 : seconds);
        const desktop = () => window.matchMedia(MQ.desktop).matches;

        const chain = createRibbonChain();
        const painter = createRibbonPainter(canvas, canvas, HERO_ART.ribbonH.src);
        const depths = q(".team-depth").map((element) => ({
          shift: DEPTH_SHIFT[Number(element.dataset.depth) as 1 | 2 | 3],
          set: gsap.quickSetter(element, "x", "px"),
        }));
        const setHandle = gsap.quickSetter(handle, "x", "px");
        const setTilt = gsap.quickSetter(".team-bow", "rotation", "deg");
        const setLean = gsap.quickSetter(".team-loaf", "rotation", "deg");

        const ribbon = { drop: 0, spread: 0 };
        let size = { width: 0, height: 0 };
        let target = 0.5;
        let phase: Phase = "waiting";
        let touched = false;
        let dragging = false;
        let visible = false;
        let scene: gsap.core.Timeline | undefined;

        const measure = () => {
          if (!frame.clientHeight) return;
          size = { width: frame.clientWidth, height: frame.clientHeight };
          chain.layout(size.height, handle.offsetTop + handle.offsetHeight * 0.336);
          chain.place(target * size.width);
          painter.resize();
        };

        const render = (now: number) => {
          if (!size.height) return;
          const { width, height } = size;
          const wave = reduced ? 0 : width * 0.003 + 2;
          const path = createPath(
            chain.nodes.map((node, index) => ({
              x: node.x + Math.sin(now * 1.7 + index * 0.8) * wave,
              y: node.y,
              z: 0.1,
            })),
          );
          const grip = chain.grip();
          const left: string[] = [];
          for (let step = 0; step <= EDGE_SAMPLES; step++) {
            const point = path.at(step / EDGE_SAMPLES);
            left.push(`${point.x.toFixed(1)}px ${point.y.toFixed(1)}px`);
          }
          const right = grip.x + (Math.max(width, grip.x) * 1.02 - grip.x) * ribbon.spread;
          top.style.clipPath = `polygon(${left.join(",")},${right.toFixed(1)}px ${(height * 1.08).toFixed(1)}px,${right.toFixed(1)}px ${(-height * 0.08).toFixed(1)}px)`;
          top.style.visibility = ribbon.spread > 0 ? "visible" : "hidden";
          setDarkSpan(section.id, ribbon.spread > 0 ? { from: path.at(0.05).x, to: right } : null);

          painter.draw({
            path,
            from: 0,
            to: ribbon.drop,
            width: clamp(30, 52, width * 0.034),
            twist: (t) => (reduced ? 0 : Math.sin(t * 7 + now * 0.9) * 0.55),
          });
          setHandle(grip.x);
          setTilt((grip.angle * 180) / Math.PI);
          if (!reduced) setLean(clamp(-3, 3, grip.velocity * -0.0016));
          const offset = grip.x - width / 2;
          depths.forEach((depth) => depth.set(reduced ? 0 : -offset * depth.shift));
        };

        const describe = () => {
          const share = Math.round(clamp(0, 1, target) * 100);
          handle.setAttribute("aria-valuenow", String(share));
          handle.setAttribute(
            "aria-valuetext",
            `${share}% ${TEAMS.panettone.product}, ${100 - share}% ${TEAMS.chocottone.product}`,
          );
        };

        const tick = (now: number, delta: number) => {
          if (!visible) return;
          const tease =
            touched || reduced || phase !== "playing"
              ? 0
              : Math.sin(now * 1.5) * Math.max(0, Math.sin(now * 0.5)) * 0.035;
          const goal = (target + tease) * size.width;
          if (reduced) chain.place(goal);
          else {
            const grip = phase === "won" ? GRIPS.sweep : dragging ? GRIPS.drag : GRIPS.rest;
            chain.advance(delta / 1000, goal, grip);
          }
          whisper();
          render(now);
        };

        const tucked = (_index: number, element: HTMLElement) => Number(element.dataset.side) * 101;
        const almost = {
          panettone: gsap.quickSetter(".team-almost-panettone", "xPercent"),
          chocottone: gsap.quickSetter(".team-almost-chocottone", "xPercent"),
        };
        const whisper = () => {
          const lead = phase === "playing" && touched ? target - 0.5 : 0;
          const shown = (amount: number) =>
            clamp(0, 1, (amount - ALMOST.from) / (ALMOST.to - ALMOST.from));
          almost.panettone((1 - shown(lead)) * 101);
          almost.chocottone((1 - shown(-lead)) * -101);
        };

        const showHint = safe(() => {
          if (phase !== "playing" || dragging || Math.abs(target - 0.5) > ALMOST.from) return;
          touched = false;
          gsap.to(".team-hint", {
            xPercent: 0,
            duration: time(1.1),
            ease: "expo.out",
            overwrite: true,
          });
        });
        const hintReturn = gsap.delayedCall(HINT_RETURN, showHint).pause();

        const hideHint = safe(() => {
          hintReturn.pause();
          touched = true;
          gsap.to(".team-hint", {
            xPercent: tucked,
            duration: time(0.3),
            ease: "power2.in",
            overwrite: true,
          });
        });

        const win = safe((team: TeamId) => {
          if (phase !== "playing") return;
          phase = "won";
          setGuest({ team });
          dragging = false;
          hideHint();
          frame.style.cursor = "default";
          target = team === "panettone" ? 1.25 : -0.25;
          const result = `.team-result-${team}`;
          const pose = RESULT_POSE[desktop() ? "desktop" : "mobile"];
          const burst = q(`.team-burst-${team}`);
          scene?.kill();
          scene = gsap.timeline({ defaults: { ease: "expo.out" } });
          scene
            .to(".team-bow", { scale: 0, duration: time(0.35), ease: "back.in(1.6)" }, 0)
            .to([handle, ".team-chevron"], { autoAlpha: 0, duration: time(0.35) }, 0)
            .to(
              ".team-title-word",
              { yPercent: -115, duration: time(0.5), stagger: time(0.03), ease: "power2.in" },
              0,
            )
            .to(".team-name", { autoAlpha: 0, duration: time(0.3), ease: "none" }, 0)
            .to(
              ".team-loaf",
              { scaleX: 1.1, scaleY: 0.94, duration: time(0.22), ease: "power2.out" },
              time(0.08),
            )
            .to(
              ".team-loaf",
              {
                x: () => size.width * pose.x,
                y: () => size.height * pose.y,
                scaleX: pose.scale,
                scaleY: pose.scale,
                duration: time(1.1),
              },
              time(0.36),
            )
            .to(
              ".team-bit",
              { autoAlpha: 0, scale: 0.4, duration: time(0.35), ease: "power2.in" },
              time(0.1),
            )
            .set(result, { autoAlpha: 1 }, time(0.5))
            .fromTo(
              `${result} .team-box`,
              { y: () => size.height * 0.7, rotation: 14 },
              { y: 0, rotation: 0, duration: time(1.2), ease: "back.out(1.2)" },
              time(0.55),
            )
            .fromTo(
              `${result} .team-result-word`,
              { yPercent: 115 },
              { yPercent: 0, duration: time(1), stagger: time(0.07) },
              time(0.6),
            )
            .fromTo(
              `${result} .team-result-item`,
              { autoAlpha: 0, y: reduced ? 0 : 24 },
              { autoAlpha: 1, y: 0, duration: time(0.8), stagger: time(0.1) },
              time(0.95),
            )
            .call(
              () => {
                if (document.activeElement === handle) handle.blur();
                one<HTMLElement>(`${result} .team-result-title`).focus({ preventScroll: true });
              },
              undefined,
              time(0.6),
            );

          if (desktop()) {
            scene.to(
              q(".team-bit").filter((bit) => Number(bit.dataset.x) > 0.6),
              { autoAlpha: 1, scale: 1, duration: time(0.9), stagger: time(0.05) },
              time(1),
            );
          }
          if (reduced) return;
          burst.forEach((bit, index) => {
            const angle = (index / burst.length) * Math.PI * 2 + random(-0.2, 0.2);
            const reach = random(0.45, 0.8);
            const at = 0.12 + random(0, 0.12);
            const duration = random(0.9, 1.4);
            scene
              ?.fromTo(
                bit,
                { x: 0, y: 0, scale: 0.4, rotation: random(-90, 90), autoAlpha: 1 },
                {
                  x: Math.cos(angle) * size.width * reach,
                  y: Math.sin(angle) * size.height * reach,
                  scale: random(1.6, 4.6),
                  rotation: random(-260, 260),
                  duration,
                  ease: "power1.in",
                },
                at,
              )
              .set(bit, { autoAlpha: 0 }, at + duration);
          });
        });

        const again = safe(() => {
          if (phase !== "won") return;
          scene?.kill();
          gsap.set([...q(".team-burst-panettone"), ...q(".team-burst-chocottone")], {
            autoAlpha: 0,
          });
          target = 0.5;
          phase = "entering";
          frame.style.cursor = "";
          describe();
          scene = gsap.timeline({
            defaults: { ease: "expo.out" },
            onComplete: () => {
              phase = "playing";
              showHint();
            },
          });
          scene
            .to(".team-result", { autoAlpha: 0, duration: time(0.25), ease: "none" }, 0)
            .to(".team-loaf", { x: 0, y: 0, scaleX: 1, scaleY: 1, duration: time(0.9) }, time(0.1))
            .to(".team-title-word", { yPercent: 0, duration: time(0.8) }, time(0.25))
            .to(".team-name", { autoAlpha: 1, duration: time(0.5) }, time(0.3))
            .to(".team-bit", { autoAlpha: 1, scale: 1, duration: time(0.6) }, time(0.2))
            .to([handle, ".team-chevron"], { autoAlpha: 1, duration: time(0.2) }, time(0.2))
            .to(".team-bow", { scale: 1, duration: time(0.7), ease: "back.out(2)" }, time(0.35))
            .call(() => handle.focus({ preventScroll: true }), undefined, time(0.3));
        });

        const move = (next: number) => {
          target = clamp(0, 1, next);
          describe();
          if (target >= WIN_AT) win("panettone");
          else if (target <= 1 - WIN_AT) win("chocottone");
        };

        let origin = { x: 0, target: 0.5, id: -1 };
        const onDown = (event: PointerEvent) => {
          if (phase !== "playing" || event.button !== 0) return;
          origin = { x: event.clientX, target, id: event.pointerId };
        };
        const onMove = (event: PointerEvent) => {
          if (event.pointerId !== origin.id || phase !== "playing") return;
          const distance = event.clientX - origin.x;
          if (!dragging) {
            if (Math.abs(distance) < DRAG_TOLERANCE) return;
            dragging = true;
            frame.setPointerCapture(event.pointerId);
            hideHint();
          }
          move(origin.target + distance / size.width);
        };
        const onUp = () => {
          if (dragging && phase === "playing") hintReturn.restart(true);
          origin.id = -1;
          dragging = false;
        };
        const onKey = (event: KeyboardEvent) => {
          if (phase !== "playing") return;
          const moves: Record<string, number> = {
            ArrowLeft: target - KEY_STEP,
            ArrowDown: target - KEY_STEP,
            ArrowRight: target + KEY_STEP,
            ArrowUp: target + KEY_STEP,
            Home: 0,
            End: 1,
          };
          const next = moves[event.key];
          if (next === undefined) return;
          event.preventDefault();
          hideHint();
          move(Math.round(next * 100) / 100);
          if (target < WIN_AT && target > 1 - WIN_AT) hintReturn.restart(true);
        };

        const idle = gsap.timeline({ paused: true });
        if (!reduced) {
          const nudge = { duration: 0.7, ease: "sine.inOut", yoyo: true, repeat: -1 };
          idle
            .fromTo(
              ".team-nudge-left",
              { x: 2, rotation: 180 },
              { x: -4, rotation: 180, ...nudge },
              0,
            )
            .fromTo(".team-nudge-right", { x: -2 }, { x: 4, ...nudge }, 0);
          q(".team-idle-panettone").forEach((bit, index) => {
            idle.fromTo(
              bit,
              { y: -12, rotation: -8 },
              {
                y: 12,
                rotation: 8,
                duration: 2.4 + (index % 4) * 0.5,
                ease: "sine.inOut",
                yoyo: true,
                repeat: -1,
              },
              (index % 5) * -0.7,
            );
          });
          q(".team-idle-chocottone").forEach((bit, index) => {
            const start = Number(bit.dataset.y);
            const duration = 7 + (index % 4) * 1.6;
            const fall = gsap.fromTo(
              bit,
              { y: () => -(start + 0.15) * size.height, rotation: 0 },
              {
                y: () => (1.15 - start) * size.height,
                rotation: index % 2 ? 200 : -200,
                duration,
                ease: "none",
                repeat: -1,
                repeatRefresh: true,
              },
            );
            idle.add(fall, 0);
          });
        }

        const enter = safe(() => {
          if (phase !== "waiting") return;
          phase = "entering";
          scene = gsap.timeline({
            defaults: { ease: "expo.out" },
            onComplete: () => {
              phase = "playing";
            },
          });
          scene
            .to(".team-title-word", { yPercent: 0, duration: time(0.9), stagger: time(0.07) }, 0)
            .to(ribbon, { drop: 1, duration: time(0.75), ease: "power2.in" }, time(0.15))
            .to(ribbon, { spread: 1, duration: time(1), ease: "expo.inOut" }, time(0.7))
            .to(
              ".team-loaf",
              {
                keyframes: { scaleX: [1, 1.05, 0.98, 1], scaleY: [1, 0.95, 1.02, 1] },
                duration: time(0.7),
                ease: "power1.inOut",
              },
              time(0.95),
            )
            .to(handle, { autoAlpha: 1, duration: time(0.1) }, time(1.15))
            .to(
              ".team-bow",
              { scale: 1, duration: time(1), ease: "elastic.out(1, 0.55)" },
              time(1.15),
            )
            .to(".team-name", { autoAlpha: 1, y: 0, duration: time(0.8) }, time(1.2))
            .to(".team-chevron", { autoAlpha: 1, duration: time(0.4) }, time(1.5))
            .to(".team-hint", { xPercent: 0, duration: time(1.1) }, time(1.6));
        });

        gsap.set(".team-title-word", { yPercent: 115 });
        gsap.set(".team-name", { autoAlpha: 0, y: reduced ? 0 : 24 });
        gsap.set([handle, ".team-chevron"], { autoAlpha: 0 });
        gsap.set(".team-hint", { xPercent: tucked });
        whisper();
        gsap.set(".team-bow", { scale: 0 });
        measure();
        describe();
        render(0);

        const observer = new ResizeObserver(() => {
          measure();
          if (phase === "won") {
            const pose = RESULT_POSE[desktop() ? "desktop" : "mobile"];
            scene?.progress(1);
            gsap.set(".team-loaf", {
              x: size.width * pose.x,
              y: size.height * pose.y,
              scaleX: pose.scale,
              scaleY: pose.scale,
            });
          }
          render(gsap.ticker.time);
        });
        observer.observe(frame);

        ScrollTrigger.create({ trigger: section, start: "top 40%", once: true, onEnter: enter });
        ScrollTrigger.create({
          trigger: section,
          start: "top bottom",
          end: "bottom top",
          onToggle: (self) => {
            visible = self.isActive;
            if (visible) idle.play();
            else idle.pause();
          },
        });

        const againButtons = q(".team-again");
        gsap.ticker.add(tick);
        frame.addEventListener("pointerdown", onDown);
        frame.addEventListener("pointermove", onMove);
        frame.addEventListener("pointerup", onUp);
        frame.addEventListener("pointercancel", onUp);
        handle.addEventListener("keydown", onKey);
        againButtons.forEach((button) => button.addEventListener("click", again));

        return () => {
          observer.disconnect();
          gsap.ticker.remove(tick);
          frame.removeEventListener("pointerdown", onDown);
          frame.removeEventListener("pointermove", onMove);
          frame.removeEventListener("pointerup", onUp);
          frame.removeEventListener("pointercancel", onUp);
          handle.removeEventListener("keydown", onKey);
          againButtons.forEach((button) => button.removeEventListener("click", again));
          top.style.clipPath = "";
          top.style.visibility = "";
          frame.style.cursor = "";
          painter.clear();
          setDarkSpan(section.id, null);
        };
      });
    },
    { scope: root },
  );
}
