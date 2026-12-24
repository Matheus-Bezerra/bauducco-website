"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { CARD } from "@/data/card";
import type { CardContent } from "@/data/types";
import { gsap, MQ, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { CARD_SIZE, createCardScene, STENCIL, type CardScene } from "./card-scene";

type Spot = { x: number; y: number };

const STEP = 26;
const FINISH_AT = 0.86;
const PROBE_EVERY = 9;
const REST: Spot = { x: 0.93, y: 0.86 };
const SWEEP_SECONDS = 2.6;
const SWEEP_TURNS = 5;
const DUST = { max: 260, margin: 0.2, perStep: 5 } as const;
const TILT = 7;

type Phase = "loading" | "ready" | "sweeping" | "lifting" | "done";
type Grain = { x: number; y: number; vx: number; vy: number; life: number; size: number };
type Controls = {
  update: (content: CardContent) => void;
  sweep: () => void;
  save: () => Promise<boolean>;
};

function fileName(name: string) {
  const slug = name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return `${[CARD.file, slug].filter(Boolean).join("-")}.png`;
}

async function deliver(blob: Blob, name: string) {
  const file = new File([blob], name, { type: "image/png" });
  const touch = window.matchMedia("(pointer: coarse)").matches;
  if (touch && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] });
      return true;
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return false;
    }
  }
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 10000);
  return true;
}

export function useCardMotion(root: RefObject<HTMLElement | null>, content: CardContent) {
  const controls = useRef<Controls | null>(null);
  const latest = useRef(content);
  const [loaded, setLoaded] = useState(false);
  const [done, setDone] = useState(false);

  useGSAP(
    () => {
      const section = root.current;
      if (!section) return;
      const q = gsap.utils.selector(section);
      const one = <T extends Element>(selector: string) => q(selector)[0] as unknown as T;
      const stage = one<HTMLElement>(".card-stage");
      const sieve = one<HTMLElement>(".card-sieve");
      const air = one<HTMLCanvasElement>(".card-air");
      const mm = gsap.matchMedia();

      mm.add({ motion: MQ.motion, reduced: MQ.reduced }, (context, contextSafe) => {
        if (!contextSafe) return;
        const reduced = Boolean(context.conditions?.reduced);
        const safe = <Args extends unknown[]>(callback: (...args: Args) => void) =>
          contextSafe(callback) as (...args: Args) => void;
        const { clamp, random } = gsap.utils;
        const airPen = air.getContext("2d");

        let scene: CardScene | null = null;
        let shown = latest.current;
        let phase: Phase = "loading";
        let landed = reduced;
        let pouring = false;
        let visible = false;
        let alive = true;
        let held = -1;
        let steps = 0;
        let airDirty = false;
        let size = { width: 1, height: 1 };
        let act: gsap.core.Timeline | undefined;
        let turn: gsap.core.Timeline | undefined;
        const goal = { ...REST };
        const place = { ...REST };
        const last = { ...REST };
        const grains: Grain[] = [];
        const setX = gsap.quickSetter(sieve, "x", "px");
        const setY = gsap.quickSetter(sieve, "y", "px");
        const setSpin = gsap.quickSetter(sieve, "rotation", "deg");
        const tiltX = gsap.quickTo(".card-tilt", "rotationX", { duration: 0.8, ease: "power3" });
        const tiltY = gsap.quickTo(".card-tilt", "rotationY", { duration: 0.8, ease: "power3" });

        const measure = () => {
          if (!stage.clientWidth) return;
          size = { width: stage.clientWidth, height: stage.clientHeight };
          air.width = air.clientWidth;
          air.height = air.clientHeight;
        };

        const rest = () => {
          goal.x = REST.x;
          goal.y = REST.y;
        };

        const settle = () => {
          phase = "done";
          setDone(true);
        };

        const complete = () => {
          act?.kill();
          scene?.fill(1);
          scene?.shed(1);
          scene?.render();
          gsap.set(".card-stencil", { autoAlpha: 0 });
        };

        const lift = safe(() => {
          if (!scene || phase === "lifting" || phase === "done") return;
          phase = "lifting";
          held = -1;
          rest();
          const flow = { shed: 0 };
          act?.kill();
          act = gsap.timeline({ onComplete: settle });
          act
            .to({}, { duration: 0.4, onUpdate: () => scene?.fill(0.09) }, 0)
            .call(() => scene?.fill(1), undefined, 0.4)
            .to(
              ".card-stencil",
              { y: "-7%", scale: 1.07, rotationX: 24, duration: 0.5, ease: "power2.out" },
              0.4,
            )
            .to(
              flow,
              {
                shed: 1,
                duration: 0.9,
                ease: "power2.in",
                onUpdate: () => scene?.shed(flow.shed),
              },
              0.5,
            )
            .to(
              ".card-stencil",
              {
                yPercent: -150,
                xPercent: 46,
                rotation: 16,
                rotationX: 50,
                duration: 0.85,
                ease: "power2.in",
              },
              0.9,
            )
            .to(".card-stencil", { autoAlpha: 0, duration: 0.3, ease: "none" }, 1.45)
            .to(".card-sieve", { autoAlpha: 0, duration: 0.4, ease: "none" }, 0.6)
            .fromTo(
              ".card-tilt",
              { scale: 1 },
              {
                keyframes: { scale: [1, 0.985, 1.012, 1] },
                duration: 0.8,
                ease: "power1.inOut",
              },
              1.3,
            );
        });

        const prepare = safe(() => {
          act?.kill();
          held = -1;
          grains.length = 0;
          scene?.clear();
          setDone(false);
          if (reduced) {
            complete();
            phase = "done";
            return;
          }
          const hidden = phase === "lifting" || phase === "done";
          phase = "ready";
          rest();
          gsap.set(".card-tilt", { scale: 1 });
          if (!hidden) return;
          gsap.fromTo(
            ".card-stencil",
            {
              autoAlpha: 0,
              x: 0,
              y: 0,
              xPercent: 0,
              yPercent: -30,
              rotation: -5,
              rotationX: 0,
              scale: 1.12,
            },
            {
              autoAlpha: 1,
              yPercent: 0,
              rotation: 0,
              scale: 1,
              duration: 0.55,
              ease: "power3.out",
              overwrite: true,
            },
          );
          gsap.to(".card-sieve", { autoAlpha: 1, duration: 0.4, overwrite: "auto" });
        });

        const sweep = safe(() => {
          if (!scene || !landed || phase === "sweeping" || phase === "lifting") return;
          if (phase === "done") prepare();
          if (reduced) return;
          phase = "sweeping";
          held = -1;
          pouring = false;
          const run = { t: 0 };
          const box = {
            left: STENCIL.x / CARD_SIZE.width + 0.08,
            right: (STENCIL.x + STENCIL.width) / CARD_SIZE.width - 0.08,
            top: STENCIL.y / CARD_SIZE.height + 0.055,
            bottom: (STENCIL.y + STENCIL.height) / CARD_SIZE.height - 0.055,
          };
          act?.kill();
          act = gsap.timeline({ onComplete: lift });
          act.to(goal, { x: box.right, y: box.top, duration: 0.6, ease: "power2.inOut" }).to(run, {
            t: 1,
            duration: SWEEP_SECONDS,
            ease: "none",
            onUpdate: () => {
              const wave = (1 + Math.cos(run.t * SWEEP_TURNS * Math.PI)) / 2;
              goal.x = box.left + (box.right - box.left) * wave;
              goal.y = box.top + (box.bottom - box.top) * run.t;
            },
          });
        });

        const update = safe((next: CardContent) => {
          const flip = shown.team !== next.team && landed && visible && !reduced;
          shown = next;
          if (!scene) return;
          const apply = () => {
            if (scene?.setContent(shown)) prepare();
          };
          if (!flip) {
            if (!turn?.isActive()) apply();
            return;
          }
          turn?.kill();
          turn = gsap.timeline();
          turn
            .to(".card-flip", { rotationY: 90, duration: 0.32, ease: "power2.in" })
            .call(apply)
            .set(".card-flip", { rotationY: -90 })
            .to(".card-flip", { rotationY: 0, duration: 0.7, ease: "back.out(1.4)" });
        });

        const save = async () => {
          if (!scene) return false;
          turn?.progress(1);
          if (phase !== "done") {
            complete();
            gsap.set(".card-sieve", { autoAlpha: 0 });
            rest();
            settle();
          }
          scene.render();
          return deliver(await scene.toBlob(), fileName(shown.name));
        };

        const drop = (x: number, y: number) => {
          scene?.sprinkle(x * CARD_SIZE.width, y * CARD_SIZE.height);
          for (let index = 0; index < DUST.perStep && grains.length < DUST.max; index++) {
            const angle = random(0, Math.PI * 2);
            const reach = Math.sqrt(Math.random()) * 0.15;
            grains.push({
              x: x + Math.cos(angle) * reach,
              y: y + Math.sin(angle) * reach * 0.8,
              vx: random(-0.05, 0.05),
              vy: random(0.02, 0.16),
              life: random(0.35, 0.9),
              size: random(1, 2.6),
            });
          }
          if (++steps % PROBE_EVERY === 0 && held >= 0 && (scene?.coverage() ?? 0) > FINISH_AT) {
            lift();
          }
        };

        const drawAir = (seconds: number) => {
          if (!airPen || (!grains.length && !airDirty)) return;
          airPen.clearRect(0, 0, air.width, air.height);
          airDirty = grains.length > 0;
          airPen.fillStyle = "#fff";
          const span = 1 + DUST.margin * 2;
          for (let index = grains.length - 1; index >= 0; index--) {
            const grain = grains[index];
            grain.life -= seconds;
            if (grain.life <= 0) {
              grains.splice(index, 1);
              continue;
            }
            grain.x += grain.vx * seconds;
            grain.y += grain.vy * seconds;
            airPen.globalAlpha = Math.min(1, grain.life * 2.4);
            airPen.fillRect(
              ((grain.x + DUST.margin) / span) * air.width,
              ((grain.y + DUST.margin) / span) * air.height,
              grain.size,
              grain.size,
            );
          }
          airPen.globalAlpha = 1;
        };

        const tick = (_time: number, delta: number) => {
          if (!visible || !scene) return;
          const seconds = Math.min(delta / 1000, 0.05);
          if (!reduced) {
            const follow = 1 - Math.exp(-seconds * (held >= 0 || phase === "sweeping" ? 22 : 7));
            const before = place.x;
            place.x += (goal.x - place.x) * follow;
            place.y += (goal.y - place.y) * follow;
            const speed = (place.x - before) / Math.max(seconds, 0.001);
            const active = held >= 0 || phase === "sweeping";
            setX(place.x * size.width);
            setY(place.y * size.height);
            setSpin(clamp(-12, 12, speed * 5) + (active ? random(-1.4, 1.4) : 0));
            const reach = Math.hypot(
              (place.x - last.x) * CARD_SIZE.width,
              (place.y - last.y) * CARD_SIZE.height,
            );
            if (!active || (phase === "sweeping" && !pouring)) Object.assign(last, place);
            else if (reach >= STEP) {
              const count = Math.min(12, Math.floor(reach / STEP));
              const from = { ...last };
              for (let index = 1; index <= count; index++) {
                const t = index / count;
                drop(from.x + (place.x - from.x) * t, from.y + (place.y - from.y) * t);
              }
              Object.assign(last, place);
            }
            drawAir(seconds);
          }
          scene.render();
        };

        const point = (event: PointerEvent) => {
          const box = stage.getBoundingClientRect();
          return {
            x: clamp(-0.1, 1.1, (event.clientX - box.left) / box.width),
            y: clamp(-0.1, 1.1, (event.clientY - box.top) / box.height),
          };
        };
        const onDown = (event: PointerEvent) => {
          if (phase !== "ready" || !landed || event.button !== 0) return;
          held = event.pointerId;
          stage.setPointerCapture(event.pointerId);
          Object.assign(goal, point(event));
        };
        const onMove = (event: PointerEvent) => {
          const at = point(event);
          if (event.pointerType === "mouse" && landed && !reduced) {
            tiltX((0.5 - at.y) * TILT);
            tiltY((at.x - 0.5) * TILT);
          }
          if (event.pointerId === held) Object.assign(goal, at);
        };
        const onUp = (event: PointerEvent) => {
          if (event.pointerId !== held) return;
          held = -1;
          if (phase === "ready") rest();
        };
        const onLeave = () => {
          tiltX(0);
          tiltY(0);
        };

        const land = safe(() => {
          if (reduced) return;
          gsap
            .timeline({ defaults: { ease: "expo.out" } })
            .to(".card-word", { yPercent: 0, duration: 0.9, stagger: 0.06 }, 0)
            .to(".card-item", { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.08 }, 0.2)
            .to(
              ".card-drop",
              {
                yPercent: 0,
                rotationX: 0,
                rotation: 0,
                scale: 1,
                duration: 1.15,
                ease: "power3.inOut",
              },
              0,
            )
            .to(".card-drop", { autoAlpha: 1, duration: 0.25, ease: "none" }, 0)
            .to(".card-shadow", { opacity: 1, scale: 1, duration: 1.15, ease: "power3.inOut" }, 0)
            .to(
              ".card-drop",
              {
                keyframes: { scale: [1, 0.98, 1] },
                duration: 0.35,
                ease: "power1.inOut",
              },
              1.13,
            )
            .fromTo(
              ".card-sieve-art",
              { xPercent: 90, yPercent: 40, rotation: 40, autoAlpha: 0 },
              { xPercent: 0, yPercent: 0, rotation: 0, autoAlpha: 1, duration: 1 },
              1.15,
            )
            .call(
              () => {
                landed = true;
              },
              undefined,
              1.6,
            );
        });

        const awaitLanding = safe(() => {
          ScrollTrigger.create({ trigger: stage, start: "top 78%", once: true, onEnter: land });
        });

        const load = async () => {
          if (phase !== "loading" || scene) return;
          const created = await createCardScene(
            one<HTMLCanvasElement>(".card-canvas"),
            one<HTMLCanvasElement>(".card-stencil"),
          );
          if (!alive) return;
          scene = created;
          phase = "ready";
          scene.setContent(shown);
          if (reduced) {
            complete();
            phase = "done";
          }
          scene.render();
          setLoaded(true);
          awaitLanding();
        };

        measure();
        const observer = new ResizeObserver(measure);
        observer.observe(stage);

        if (!reduced) {
          gsap.set(".card-word", { yPercent: 115 });
          gsap.set(".card-item", { autoAlpha: 0, y: 24 });
          gsap.set(".card-drop", {
            yPercent: -60,
            rotationX: 52,
            rotation: -14,
            scale: 1.25,
            autoAlpha: 0,
          });
          gsap.set(".card-shadow", { opacity: 0, scale: 0.7 });
          gsap.set(".card-sieve-art", { autoAlpha: 0 });
          gsap.fromTo(
            ".card-dawn",
            { opacity: 1 },
            {
              opacity: 0,
              ease: "none",
              scrollTrigger: { trigger: section, start: "top 95%", end: "top 45%", scrub: true },
            },
          );
        }

        ScrollTrigger.create({
          trigger: section,
          start: "top bottom+=1200",
          once: true,
          onEnter: () => void load().catch(() => setLoaded(false)),
        });
        ScrollTrigger.create({
          trigger: section,
          start: "top bottom",
          end: "bottom top",
          onToggle: (self) => {
            visible = self.isActive;
          },
        });

        gsap.ticker.add(tick);
        stage.addEventListener("pointerdown", onDown);
        stage.addEventListener("pointermove", onMove);
        stage.addEventListener("pointerup", onUp);
        stage.addEventListener("pointercancel", onUp);
        stage.addEventListener("pointerleave", onLeave);
        controls.current = { update, sweep, save };

        return () => {
          alive = false;
          controls.current = null;
          act?.kill();
          turn?.kill();
          observer.disconnect();
          gsap.ticker.remove(tick);
          stage.removeEventListener("pointerdown", onDown);
          stage.removeEventListener("pointermove", onMove);
          stage.removeEventListener("pointerup", onUp);
          stage.removeEventListener("pointercancel", onUp);
          stage.removeEventListener("pointerleave", onLeave);
        };
      });
    },
    { scope: root },
  );

  useEffect(() => {
    latest.current = content;
    controls.current?.update(content);
  }, [content]);

  return {
    loaded,
    done,
    sweep: () => controls.current?.sweep(),
    save: () => controls.current?.save() ?? Promise.resolve(false),
  };
}
