"use client";

import type { RefObject } from "react";
import { HERO_BITS, HERO_CRUMBS } from "@/data/hero";
import { HERO_ART } from "@/data/hero-art.generated";
import { gsap, MQ, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { glideTo, lockScroll, unlockScroll } from "@/lib/scroll-lock";
import { createPath, createRibbonPainter, type RibbonPath, type RibbonPoint } from "./ribbon";

const DEPTH_SCALE = { 1: 0.75, 2: 1, 3: 1.45 } as const;
const DEPTH_PARALLAX = { 1: 10, 2: 22, 3: 40 } as const;
const DEPTH_SPEED = { 1: 2.2, 2: 1.7, 3: 1.3 } as const;
const FLAP_OPEN = { front: -165, back: 35, side: 115 } as const;
const FLAP_CLOSED = { front: 90, back: -90 } as const;
const KNOT = { x: 0.5, y: 0.274 } as const;
const LOAF = { height: 1.15, inBox: 0.54, bottom: 0.97 } as const;
const PULL_DISTANCE = 0.62;
const PULL_RELEASE = 0.55;
const REARM_AFTER = 0.05;
const CLICK_TOLERANCE = { mouse: 6, touch: 24 } as const;
const OPEN_SECONDS = 8.5;
const FOCUS = "50% 56%";

const { clamp } = gsap.utils;
const ramp = (value: number, start: number, end: number) =>
  clamp(0, 1, (value - start) / (end - start));

type Metrics = { width: number; height: number; size: number; top: number; knot: RibbonPoint };

function introPath({ width, height, size, top, knot }: Metrics) {
  const points: RibbonPoint[] = [
    { x: -width * 0.12, y: height * 0.2, z: 1 },
    { x: width * 0.1, y: height * 0.36, z: 1.4 },
    { x: Math.min(width * 0.18, knot.x - size), y: height * 0.78, z: 1 },
    { x: knot.x - size * 0.86, y: height * 0.9, z: 0.7 },
  ];
  const steps = 15;
  for (let step = 2; step <= steps; step++) {
    const t = step / steps;
    const angle = t * Math.PI * 2.5;
    const radius = size * 0.64 * (1 - t ** 3);
    const middle = top + size * 0.72 + (knot.y - top - size * 0.72) * t;
    points.push({
      x: knot.x - Math.cos(angle) * radius,
      y: middle + Math.sin(angle) * size * 0.13 * (1 - t ** 3),
      z: Math.sin(angle) * 0.9,
    });
  }
  return createPath(points);
}

function loosePath({ width, height, size, knot }: Metrics) {
  return createPath([
    knot,
    { x: knot.x + size * 0.3, y: knot.y + size * 0.3, z: 0.3 },
    { x: knot.x + size * 0.66, y: knot.y + size * 0.12, z: 0.8 },
    { x: knot.x + size * 1.05, y: knot.y + size * 0.52, z: 1.2 },
    { x: Math.max(width * 1.2, knot.x + size * 1.7), y: height * 0.7, z: 1.6 },
  ]);
}

export function useHeroMotion(root: RefObject<HTMLElement | null>) {
  useGSAP(
    () => {
      const section = root.current;
      if (!section) return;
      const q = gsap.utils.selector(section);
      const one = <T extends Element>(selector: string) => q(selector)[0] as unknown as T;
      const frame = one<HTMLElement>(".hero-frame");
      const area = one<HTMLElement>(".hero-area");
      const place = one<HTMLElement>(".hero-place");
      const stage = one<HTMLElement>(".hero-stage");
      const skip = one<HTMLElement>(".hero-skip");
      const pullButton = one<HTMLButtonElement>(".hero-pull");
      const shakeButton = one<HTMLButtonElement>(".hero-shake-button");
      const mm = gsap.matchMedia();

      gsap.set(".flap-front", { rotationX: FLAP_CLOSED.front });
      gsap.set(".flap-back", { rotationX: FLAP_CLOSED.back });
      gsap.set(".flap-side", { rotationX: 90, rotation: 0 });
      gsap.set(".hero-loaf", { scale: LOAF.inBox / LOAF.height });

      mm.add(MQ.motion, (_context, contextSafe) => {
        if (!contextSafe) return;
        const safe = <Args extends unknown[]>(callback: (...args: Args) => void) =>
          contextSafe(callback) as (...args: Args) => void;
        const { random } = gsap.utils;
        const painter = createRibbonPainter(
          one<HTMLCanvasElement>(".ribbon-back"),
          one<HTMLCanvasElement>(".ribbon-front"),
          HERO_ART.ribbonH.src,
        );

        const measure = (): Metrics => {
          const size = stage.clientWidth;
          const top = area.offsetTop + place.offsetTop;
          const width = frame.clientWidth;
          return {
            width,
            height: frame.clientHeight,
            size,
            top,
            knot: { x: width / 2, y: top + size * KNOT.y, z: 0.2 },
          };
        };

        let metrics = measure();
        let flight = introPath(metrics);
        let loose = loosePath(metrics);
        painter.resize();

        const ribbonWidth = () => metrics.size * 0.085;
        const bow = { untie: 0, pull: 0, fall: 0 };
        const hand = { x: 0, y: 0 };
        let holding = false;
        let tapPull: gsap.core.Tween | undefined;
        let released = false;
        let leftTop = false;
        let ready = false;
        let scrollTrigger: ScrollTrigger | undefined;

        const heldPath = (): RibbonPath => {
          const { knot, size, height } = metrics;
          const dx = hand.x - knot.x;
          const dy = hand.y - knot.y;
          const reach = Math.hypot(dx, dy) || 1;
          const slack = Math.max(0, 1 - reach / (size * PULL_DISTANCE)) * size * 0.12;
          const drop = bow.fall ** 2 * height;
          const glide = bow.fall * size * 0.9;
          const ux = dx / reach;
          const uy = dy / reach;
          const point = (along: number, sag: number, lag: number): RibbonPoint => ({
            x: knot.x + dx * along + ux * glide * lag,
            y: knot.y + dy * along + uy * glide * lag + sag + drop * lag,
            z: 0.3 + along * 0.4,
          });
          const start = 0.05 * (size / reach);
          return createPath([
            point(Math.min(0.4, start), 0, 1.5),
            point(0.5, slack + Math.sin(bow.fall * 9) * size * 0.12, 1.15),
            point(1, 0, 1),
            {
              ...point(1, size * 0.1, 0.9),
              x: hand.x + ux * (size * 0.07 + glide * 0.9),
            },
          ]);
        };

        const renderBow = () => {
          const amount = Math.max(bow.untie, bow.pull * 0.72, released ? 1 : 0);
          const pulling = holding || bow.pull > 0.01 || bow.fall > 0;
          const loops = 1 - ramp(amount, 0, 0.72);
          const knotScale = 1 - ramp(amount, 0.7, 1);
          gsap.set(q(".bow-loop-l"), { scale: loops, rotation: -amount * 14 });
          gsap.set(q(".bow-loop-r"), { scale: loops, rotation: amount * 14 });
          gsap.set(q(".bow-knot"), { scale: knotScale, rotation: amount * 30 });
          gsap.set(q(".bow-tail-l"), { scale: 1 - ramp(amount, 0.1, 0.8), rotation: amount * 20 });
          gsap.set(q(".bow-tail-r"), {
            scale: 1 - ramp(bow.untie, 0, 0.3),
            autoAlpha: released ? 0 : 1 - ramp(bow.pull, 0, 0.3),
          });
          gsap.set(q(".bow-sheen-mask"), { autoAlpha: amount > 0 ? 0 : 1 });
          gsap.set(pullButton, { visibility: amount >= 1 && !holding ? "hidden" : "visible" });

          if (pulling && bow.fall < 1) {
            painter.draw({
              path: heldPath(),
              from: 0,
              to: 1,
              width: ribbonWidth() * (0.4 + 0.6 * ramp(bow.pull, 0, 0.5)),
              twist: (t) => Math.sin(t * Math.PI) * (0.5 + bow.fall * 4),
            });
          } else if (!released && bow.untie > 0 && bow.untie < 1) {
            painter.draw({
              path: loose,
              from: ramp(bow.untie, 0.4, 1),
              to: ramp(bow.untie, 0, 0.62),
              width: ribbonWidth(),
              twist: (t) => Math.sin(t * 9 + bow.untie * 5) * 1.5,
            });
          } else {
            painter.clear();
          }
        };

        const loafPose = (heightShare: number, widthShare: number, centerY: number) => {
          const tall = Math.min(metrics.height * heightShare, metrics.width * widthShare);
          const base = metrics.top + metrics.size * LOAF.bottom;
          return {
            scale: tall / (metrics.size * LOAF.height),
            y: metrics.height * centerY + tall / 2 - base,
          };
        };
        const climax = () => loafPose(0.66, 0.84, 0.56);
        const spread = () => (window.matchMedia(MQ.desktop).matches ? 30 : 10);
        const rest = () => loafPose(0.5, 0.62, 0.63);

        const buildScroll = safe(() => {
          const tl = gsap.timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: section,
              start: "top top",
              end: "bottom bottom",
              scrub: 0.6,
              invalidateOnRefresh: true,
              onUpdate: (self) => {
                if (self.progress > REARM_AFTER) leftTop = true;
                if (released && leftTop && self.progress < 0.004 && self.direction === -1) {
                  released = false;
                  leftTop = false;
                  bow.fall = 0;
                  bow.pull = 0;
                  renderBow();
                }
              },
            },
          });
          scrollTrigger = tl.scrollTrigger;

          tl.fromTo(".hero-progress", { scaleY: 0 }, { scaleY: 1, duration: 10 }, 0)
            .to(".hero-hint", { autoAlpha: 0, y: 16, duration: 0.4 }, 0)
            .to(bow, { untie: 1, duration: 1.7, onUpdate: renderBow }, 0.05)
            .to(
              ".ribbon-top",
              { clipPath: "inset(0% 50% 0% 50%)", duration: 0.7, ease: "power2.inOut" },
              0.9,
            )
            .to(
              ".flap-front",
              { rotationX: FLAP_OPEN.front, duration: 1, ease: "power2.inOut" },
              1.5,
            )
            .to(
              ".flap-back",
              { rotationX: FLAP_OPEN.back, duration: 1, ease: "power2.inOut" },
              1.75,
            )
            .to(".flap-left", { rotation: -FLAP_OPEN.side, duration: 0.9, ease: "power2.out" }, 2.2)
            .to(
              ".flap-right",
              { rotation: FLAP_OPEN.side, duration: 0.9, ease: "power2.out" },
              2.28,
            )
            .fromTo(
              ".hero-beam",
              { autoAlpha: 0, scaleY: 0.1, scaleX: 0.7 },
              { autoAlpha: 1, scaleY: 1, scaleX: 1, duration: 1.5, ease: "power2.out" },
              1.9,
            )
            .fromTo(
              ".hero-spot",
              { scale: 1 },
              { scale: 1.7, duration: 2.6, ease: "power1.inOut" },
              1.9,
            )
            .to(
              ".title-word",
              { yPercent: -110, autoAlpha: 0, duration: 0.7, stagger: 0.05, ease: "power2.in" },
              2.5,
            )
            .to(
              ".hero-loaf",
              { y: () => -metrics.size * 0.52, duration: 1.8, ease: "power2.out" },
              3.1,
            )
            .fromTo(".hero-steam", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.8 }, 3.7)
            .to(".hero-box", { y: () => metrics.height, duration: 1.5, ease: "power2.in" }, 4.8)
            .to(".hero-ground", { autoAlpha: 0, duration: 0.6 }, 4.8)
            .to(".hero-beam", { autoAlpha: 0, duration: 1 }, 4.9)
            .to(
              ".hero-loaf",
              {
                scale: () => climax().scale,
                y: () => climax().y,
                duration: 1.5,
                ease: "power2.inOut",
              },
              4.9,
            )
            .fromTo(
              ".hero-seam",
              { autoAlpha: 0, scaleY: 0 },
              { autoAlpha: 1, scaleY: 1, duration: 0.4, ease: "power2.in" },
              6.25,
            )
            .to(".loaf-half-l", { rotation: -1.5, duration: 0.2 }, 6.6)
            .to(".loaf-half-r", { rotation: 1.5, duration: 0.2 }, 6.6)
            .fromTo(".loaf-crumb", { opacity: 0 }, { opacity: 1, duration: 0.12 }, 6.74)
            .to(".hero-steam", { autoAlpha: 0, duration: 0.4 }, 6.5)
            .set([".hero-sweep-gold", ".hero-sweep-cream"], { visibility: "visible" }, 6.7)
            .fromTo(
              ".hero-sweep-gold",
              { clipPath: `circle(0% at ${FOCUS})` },
              { clipPath: `circle(125% at ${FOCUS})`, duration: 1.15, ease: "power1.in" },
              6.7,
            )
            .fromTo(
              ".hero-sweep-cream",
              { clipPath: `circle(0% at ${FOCUS})` },
              { clipPath: `circle(125% at ${FOCUS})`, duration: 1.25, ease: "power1.in" },
              6.92,
            )
            .to(".hero-seam", { autoAlpha: 0, scaleX: 3, duration: 0.2, ease: "power2.out" }, 6.82)
            .to(
              ".loaf-half-l",
              { xPercent: () => -spread(), rotation: -11, duration: 1.5, ease: "power3.out" },
              6.8,
            )
            .to(
              ".loaf-half-r",
              { xPercent: () => spread(), rotation: 11, duration: 1.5, ease: "power3.out" },
              6.8,
            )
            .to(
              [".loaf-crust-l", ".loaf-crust-r"],
              { scaleX: 0, autoAlpha: 0, duration: 0.55, ease: "power2.out" },
              6.8,
            )
            .to(
              ".hero-loaf",
              {
                scale: () => rest().scale,
                y: () => rest().y,
                duration: 1.3,
                ease: "power2.inOut",
              },
              7.3,
            )
            .fromTo(
              ".reveal-word",
              { yPercent: 110 },
              { yPercent: 0, duration: 0.8, stagger: 0.06, ease: "power3.out" },
              8.15,
            );

          q(".hero-crumb").forEach((el) => {
            const crumb = HERO_CRUMBS[Number(el.dataset.crumb)];
            const start = 6.8 + crumb.delay;
            tl.set(el, { autoAlpha: 1 }, start)
              .fromTo(
                el,
                { x: 0, rotation: 0, scale: 0.3 },
                {
                  x: () => crumb.x * metrics.width,
                  rotation: crumb.rotate,
                  scale: 1,
                  duration: 1.9,
                  ease: "power2.out",
                },
                start,
              )
              .fromTo(
                el,
                { y: 0 },
                { y: () => -crumb.lift * metrics.height, duration: 0.7, ease: "power2.out" },
                start,
              )
              .to(
                el,
                { y: () => metrics.height * 0.75, duration: 1.2, ease: "power2.in" },
                start + 0.7,
              );
          });

          q(".hero-bit").forEach((el) => {
            const bit = HERO_BITS[Number(el.dataset.bit)];
            const start = 6.9 + (3 - bit.depth) * 0.12;
            const settled = start + DEPTH_SPEED[bit.depth];
            tl.fromTo(
              el,
              { x: 0, y: 0, scale: 0.2, rotation: 0, autoAlpha: 0 },
              {
                x: () => bit.x * metrics.width * 0.5,
                y: () => bit.y * metrics.height * 0.38,
                scale: DEPTH_SCALE[bit.depth],
                rotation: bit.rotate * 3,
                autoAlpha: 1,
                duration: DEPTH_SPEED[bit.depth],
                ease: "expo.out",
              },
              start,
            ).to(
              el,
              {
                y: `-=${bit.depth * 16}`,
                rotation: `+=${bit.rotate}`,
                duration: 10 - settled,
              },
              settled,
            );
          });
          ScrollTrigger.refresh();
        });

        const onRefresh = () => {
          metrics = measure();
          flight = introPath(metrics);
          loose = loosePath(metrics);
          painter.resize();
          if (ready) renderBow();
        };
        const onRefreshed = () => {
          if (ready) renderBow();
        };
        ScrollTrigger.addEventListener("refreshInit", onRefresh);
        ScrollTrigger.addEventListener("refresh", onRefreshed);

        const startIdle = safe(() => {
          gsap.to(".hero-bow-sway", {
            rotation: 2.5,
            duration: 2.4,
            ease: "sine.inOut",
            yoyo: true,
            repeat: -1,
          });
          q(".steam-wisp").forEach((wisp, index) => {
            gsap.fromTo(
              wisp,
              { yPercent: 22, scaleY: 0.7, scaleX: index % 2 ? -1 : 1, opacity: 0 },
              {
                keyframes: { opacity: [0, 0.85, 0.6, 0], yPercent: [22, 8, -8, -26] },
                scaleY: 1.15,
                duration: 4.2 + index * 0.7,
                delay: index * 1.1,
                ease: "none",
                repeat: -1,
              },
            );
          });
        });

        const flightState = { head: 0, tail: 0 };
        const drawFlight = () => {
          if (flightState.tail >= 1) {
            painter.clear();
            return;
          }
          painter.draw({
            path: flight,
            from: flightState.tail,
            to: flightState.head,
            width: ribbonWidth() * 1.1,
            twist: (t) => Math.sin(t * 11 - flightState.head * 4) * 1.6 * (1 - t ** 2),
          });
        };

        const intro = gsap.timeline({
          defaults: { ease: "expo.out" },
          paused: true,
          onComplete: () => {
            gsap.set(skip, { autoAlpha: 0 });
            window.removeEventListener("keydown", onKey);
            painter.clear();
            ready = true;
            startIdle();
            buildScroll();
            unlockScroll();
          },
        });

        const lit = 2.75;
        intro
          .set(".hero-veil", { autoAlpha: 0.86 }, 0)
          .fromTo(".hero-spot", { opacity: 0 }, { opacity: 0.22, duration: 1.2, ease: "none" }, 0)
          .from(".hero-box-in", { autoAlpha: 0, duration: 0.9, ease: "none" }, 0.2)
          .to(
            flightState,
            { head: 1, duration: 2.5, ease: "sine.inOut", onUpdate: drawFlight },
            0.15,
          )
          .to(
            flightState,
            { tail: 1, duration: 1.75, ease: "power2.in", onUpdate: drawFlight },
            1.15,
          )
          .fromTo(
            ".ribbon-top",
            { clipPath: "inset(0% 50% 0% 50%)" },
            { clipPath: "inset(0% 0% 0% 0%)", duration: 0.45, ease: "power2.inOut" },
            2.35,
          )
          .to(
            ".hero-box-in",
            {
              keyframes: { scaleX: [1, 0.95, 1.03, 1], scaleY: [1, 1.04, 0.97, 1] },
              transformOrigin: "50% 100%",
              duration: 0.6,
              ease: "power1.inOut",
            },
            lit - 0.1,
          )
          .fromTo(
            ".hero-bow",
            { autoAlpha: 0 },
            { autoAlpha: 1, duration: 0.1, ease: "none" },
            lit - 0.1,
          )
          .fromTo(
            ".hero-bow",
            { scaleX: 0.1, scaleY: 0.1, rotation: -18 },
            {
              keyframes: {
                scaleX: [0.1, 1.26, 0.92, 1.04, 1],
                scaleY: [0.1, 0.8, 1.1, 0.98, 1],
                easeEach: "power2.out",
              },
              rotation: 0,
              duration: 1.05,
              ease: "none",
            },
            lit - 0.1,
          )
          .to(".hero-veil", { autoAlpha: 0, duration: 0.55, ease: "power2.out" }, lit)
          .to(".hero-spot", { opacity: 1, duration: 0.7, ease: "power2.out" }, lit)
          .fromTo(
            ".hero-spot",
            { scale: 0.35 },
            { scale: 1, duration: 1.4, ease: "expo.out", immediateRender: false },
            lit,
          )
          .fromTo(
            ".hero-ground",
            { scaleX: 0.4, autoAlpha: 0 },
            { scaleX: 1, autoAlpha: 1, duration: 1 },
            lit,
          )
          .from(".title-word", { yPercent: 110, duration: 1, stagger: 0.06 }, lit + 0.1)
          .fromTo(
            ".glint-sweep",
            { xPercent: 0 },
            { xPercent: 680, duration: 1.2, ease: "power2.inOut" },
            lit + 0.3,
          )
          .fromTo(
            ".bow-sheen",
            { xPercent: 0 },
            { xPercent: 600, duration: 1.1, ease: "power2.inOut" },
            lit + 0.5,
          )
          .from(".hero-hint", { autoAlpha: 0, y: 12, duration: 0.7 }, lit + 0.9);

        q(".hero-dust").forEach((dust, index) => {
          const angle = random(-Math.PI, 0);
          const distance = random(0.25, 0.75) * metrics.size;
          const at = lit + index * 0.008;
          intro
            .fromTo(
              dust,
              { x: 0, y: 0, scale: 0, autoAlpha: 0 },
              {
                x: Math.cos(angle) * distance,
                y: Math.sin(angle) * distance * 0.8,
                scale: random(0.6, 1.5),
                autoAlpha: 1,
                duration: 0.7,
                ease: "power3.out",
              },
              at,
            )
            .to(
              dust,
              { y: `+=${metrics.size * 0.12}`, autoAlpha: 0, duration: 0.9, ease: "power1.in" },
              at + 0.6,
            );
        });

        q(".hero-mote").forEach((mote) => {
          gsap.fromTo(
            mote,
            { autoAlpha: 0, x: 0, y: 0 },
            {
              keyframes: { autoAlpha: [0, 0.7, 0] },
              x: random(-50, 50),
              y: random(-120, -50),
              duration: random(5, 9),
              delay: random(1, 6),
              ease: "none",
              repeat: -1,
            },
          );
        });

        gsap.set(".reveal-word", { y: 0, yPercent: 110 });
        section.removeAttribute("data-intro");

        const finish = () => intro.progress(1);
        function onKey(event: KeyboardEvent) {
          if (event.key === "Escape") finish();
        }

        const release = safe(() => {
          holding = false;
          released = true;
          leftTop = false;
          pullButton.blur();
          gsap.to(bow, { fall: 1, duration: 0.95, ease: "power1.in", onUpdate: renderBow });
          if (!scrollTrigger) return;
          glideTo(scrollTrigger.end, OPEN_SECONDS);
        });

        const setHand = (x: number, y: number) => {
          hand.x = x;
          hand.y = y;
          const reach = Math.hypot(x - metrics.knot.x, y - metrics.knot.y);
          bow.pull = clamp(0, 1, reach / (metrics.size * PULL_DISTANCE));
          renderBow();
        };
        const restHand = () => ({
          x: metrics.knot.x + metrics.size * 0.13,
          y: metrics.knot.y + metrics.size * 0.22,
        });

        let origin = { x: 0, y: 0 };
        let moved = false;
        const available = () => ready && !released && !tapPull?.isActive() && bow.untie < 0.05;
        const onDown = (event: PointerEvent) => {
          moved = false;
          if (!available() || event.button !== 0) return;
          gsap.killTweensOf(bow, "pull,fall");
          gsap.killTweensOf(hand);
          holding = true;
          origin = { x: event.clientX, y: event.clientY };
          pullButton.setPointerCapture(event.pointerId);
        };
        const onMove = (event: PointerEvent) => {
          if (!holding || tapPull?.isActive()) return;
          const distance = Math.hypot(event.clientX - origin.x, event.clientY - origin.y);
          const tolerance =
            event.pointerType === "mouse" ? CLICK_TOLERANCE.mouse : CLICK_TOLERANCE.touch;
          if (!moved && distance < tolerance) return;
          moved = true;
          const box = frame.getBoundingClientRect();
          setHand(event.clientX - box.left, event.clientY - box.top);
          if (bow.pull >= 1) release();
        };
        const autoPull = safe(() => {
          if (!available()) return;
          hand.x = metrics.knot.x + metrics.size * 0.02;
          hand.y = metrics.knot.y + metrics.size * 0.02;
          holding = true;
          tapPull = gsap.to(hand, {
            x: metrics.knot.x + metrics.size * 0.52,
            y: metrics.knot.y + metrics.size * 0.36,
            duration: 0.65,
            ease: "power1.in",
            onUpdate: () => setHand(hand.x, hand.y),
            onComplete: release,
          });
        });

        const onUp = safe((event: PointerEvent) => {
          if (!holding || tapPull?.isActive()) return;
          holding = false;
          if (!moved) {
            if (event.type === "pointerup") autoPull();
            return;
          }
          if (bow.pull >= PULL_RELEASE) {
            release();
            return;
          }
          gsap.to(hand, {
            ...restHand(),
            duration: 0.35,
            ease: "back.out(2)",
            onUpdate: () => setHand(hand.x, hand.y),
            onComplete: () => {
              bow.pull = 0;
              renderBow();
            },
          });
        });
        const onClick = (event: MouseEvent) => {
          if (event.detail === 0) autoPull();
        };

        let shaking: gsap.core.Tween | null = null;
        const onShake = safe(() => {
          if (shaking?.isActive() || !available()) return;
          shaking = gsap.to(".hero-shake", {
            keyframes: { rotation: [0, -7, 6, -4, 2, 0], y: [0, -16, 0, -7, 0, 0] },
            duration: 0.75,
            ease: "power1.inOut",
          });
        });

        pullButton.addEventListener("pointerdown", onDown);
        pullButton.addEventListener("pointermove", onMove);
        pullButton.addEventListener("pointerup", onUp);
        pullButton.addEventListener("pointercancel", onUp);
        pullButton.addEventListener("click", onClick);
        shakeButton.addEventListener("click", onShake);

        if (window.scrollY > 10) {
          finish();
        } else {
          lockScroll();
          gsap.set(skip, { autoAlpha: 1 });
          skip.addEventListener("click", finish);
          window.addEventListener("keydown", onKey);
          intro.play();
        }

        return () => {
          ScrollTrigger.removeEventListener("refreshInit", onRefresh);
          ScrollTrigger.removeEventListener("refresh", onRefreshed);
          skip.removeEventListener("click", finish);
          window.removeEventListener("keydown", onKey);
          pullButton.removeEventListener("pointerdown", onDown);
          pullButton.removeEventListener("pointermove", onMove);
          pullButton.removeEventListener("pointerup", onUp);
          pullButton.removeEventListener("pointercancel", onUp);
          pullButton.removeEventListener("click", onClick);
          shakeButton.removeEventListener("click", onShake);
          painter.clear();
          unlockScroll();
        };
      });

      mm.add(`${MQ.motion} and (hover: hover) and (pointer: fine)`, () => {
        const layers = q(".hero-depth").map((layer) => {
          const depth = Number(layer.dataset.depth) as 1 | 2 | 3;
          return {
            depth,
            x: gsap.quickTo(layer, "x", { duration: 0.9, ease: "power3.out" }),
            y: gsap.quickTo(layer, "y", { duration: 0.9, ease: "power3.out" }),
          };
        });
        const move = (event: PointerEvent) => {
          const nx = event.clientX / window.innerWidth - 0.5;
          const ny = event.clientY / window.innerHeight - 0.5;
          layers.forEach((layer) => {
            layer.x(nx * DEPTH_PARALLAX[layer.depth]);
            layer.y(ny * DEPTH_PARALLAX[layer.depth]);
          });
        };
        section.addEventListener("pointermove", move);
        return () => section.removeEventListener("pointermove", move);
      });
    },
    { scope: root },
  );
}
