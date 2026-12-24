"use client";

import { Fragment, useRef, type CSSProperties } from "react";
import { HERO, HERO_BITS, HERO_CRUMBS } from "@/data/hero";
import { HERO_ART } from "@/data/hero-art.generated";
import { THEMES } from "@/data/themes";
import { themeStyle } from "@/lib/theme";
import {
  Bit,
  BowArt,
  BoxFace,
  BoxInterior,
  Crumb,
  Flap,
  LoafCrumb,
  LoafCrust,
  RibbonTop,
  Steam,
} from "./HeroArt";
import { useHeroMotion } from "./useHeroMotion";

const BIT_SCALE = 1.6;
const DUST_COUNT = 24;
const MOTE_COUNT = 16;
const SIDE_FLAP_SHAPE = {
  left: "polygon(0% 0%, 100% 18%, 100% 82%, 0% 100%)",
  right: "polygon(0% 18%, 100% 0%, 100% 100%, 0% 82%)",
} as const;
const BOX_GEOMETRY = {
  "--face": "70%",
  "--face-left": "11%",
  "--face-w": "78%",
  "--inset": "16.46%",
  "--top-w": "67.08%",
  "--depth": "calc(var(--w) * 0.36)",
  "--ribbon": "calc(var(--w) * 0.07)",
} as CSSProperties;
const BOX_VIEW = "perspective-[calc(var(--w)*2.4)] perspective-origin-[50%_-45%]";

function Words({ text, className }: { text: string; className: string }) {
  return text.split(" ").map((word, index) => (
    <Fragment key={`${word}-${index}`}>
      {index > 0 && " "}
      <span className="-mb-[0.12em] inline-block overflow-hidden pb-[0.12em]">
        <span className={`inline-block ${className}`}>{word}</span>
      </span>
    </Fragment>
  ));
}

function BitLayer({ depth }: { depth: 1 | 2 | 3 }) {
  return (
    <div
      data-depth={depth}
      aria-hidden="true"
      className="hero-depth pointer-events-none absolute inset-0"
      style={{ zIndex: depth === 3 ? 30 : depth === 2 ? 20 : 3 }}
    >
      {HERO_BITS.map((bit, index) =>
        bit.depth === depth ? (
          <div
            key={index}
            data-bit={index}
            className={`hero-bit invisible absolute top-[56%] left-1/2 aspect-square will-change-transform ${
              bit.desktopOnly ? "max-dk:hidden" : ""
            }`}
            style={{
              width: `calc(var(--w) * ${bit.size * BIT_SCALE})`,
              marginLeft: `calc(var(--w) * ${(-bit.size * BIT_SCALE) / 2})`,
              marginTop: `calc(var(--w) * ${(-bit.size * BIT_SCALE) / 2})`,
            }}
          >
            <Bit kind={bit.kind} />
          </div>
        ) : null,
      )}
    </div>
  );
}

export function Hero() {
  const root = useRef<HTMLElement>(null);
  useHeroMotion(root);

  return (
    <section
      ref={root}
      id={HERO.id}
      data-intro=""
      aria-labelledby="hero-titulo"
      style={themeStyle(THEMES.night)}
      className="hero relative h-[340svh] bg-bg text-fg motion-reduce:h-svh dk:h-[420svh]"
    >
      <div
        className="hero-frame sticky top-0 flex h-svh flex-col items-center overflow-hidden bg-[radial-gradient(ellipse_at_50%_62%,var(--bg2),var(--bg)_68%)] pt-24 pb-5 dk:pt-28 dk:pb-6"
        style={{ "--w": "min(58svh, 82vw, 640px)" } as CSSProperties}
      >
        <div
          aria-hidden="true"
          className="hero-spot pointer-events-none absolute top-[62%] left-1/2 z-1 -mt-[70svh] -ml-[70svh] size-[140svh] bg-[radial-gradient(closest-side,rgb(253_183_26/0.5),rgb(242_140_0/0.2)_42%,transparent)]"
        />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-1">
          {Array.from({ length: MOTE_COUNT }, (_, index) => (
            <span
              key={index}
              className={`hero-mote invisible absolute rounded-full bg-gold/70 ${
                index % 4 === 0 ? "size-2.5 blur-[2px]" : "size-1"
              }`}
              style={{ left: `${(index * 37 + 6) % 97}%`, top: `${(index * 53 + 18) % 88}%` }}
            />
          ))}
        </div>
        <div
          aria-hidden="true"
          className="hero-sweep-gold pointer-events-none invisible absolute inset-0 z-2 bg-gold"
        />
        <div
          aria-hidden="true"
          className="hero-sweep-cream pointer-events-none invisible absolute inset-0 z-2 bg-cream"
        />
        <canvas
          aria-hidden="true"
          className="ribbon-back pointer-events-none absolute inset-0 z-4 size-full"
        />
        <BitLayer depth={1} />
        <div className="hero-title relative z-40 grid px-(--gutter) text-center">
          <h1
            id="hero-titulo"
            className="mx-auto max-w-[17ch] font-display text-title leading-display font-black tracking-display [grid-area:1/1]"
          >
            <Words text={HERO.title} className="title-word" />
          </h1>
          <p className="mx-auto max-w-[17ch] self-center font-display text-title leading-display font-black tracking-display text-chocolate [grid-area:1/1]">
            <Words text={HERO.reveal} className="reveal-word" />
          </p>
        </div>

        <div className="hero-area relative z-10 w-full flex-1">
          <div className="hero-place absolute inset-x-0 bottom-0 flex justify-center max-dk:bottom-[8%]">
            <div className="hero-box-in">
              <div className="hero-shake">
                <div className="hero-stage relative aspect-square w-(--w)" style={BOX_GEOMETRY}>
                  <span role="img" aria-label={HERO.artLabel} className="sr-only" />
                  <div
                    aria-hidden="true"
                    className="hero-ground absolute bottom-[-4%] left-[10%] h-[8%] w-[80%] rounded-[50%] bg-black/70 blur-xl"
                  />
                  <div aria-hidden="true" className={`hero-box absolute inset-0 ${BOX_VIEW}`}>
                    <div className="absolute inset-0 transform-3d">
                      <BoxInterior className="absolute bottom-[calc(var(--face)-var(--w)*0.03)] left-(--inset) h-(--depth) w-(--top-w) origin-bottom rotate-x-90" />
                      <Flap
                        className="flap-side flap-left absolute bottom-[calc(var(--face)-1px)] left-(--inset) h-(--depth) w-[calc(var(--top-w)/2)] origin-bottom-left"
                        position="10% 20%"
                        shape={SIDE_FLAP_SHAPE.left}
                      />
                      <Flap
                        className="flap-side flap-right absolute right-(--inset) bottom-[calc(var(--face)-1px)] h-(--depth) w-[calc(var(--top-w)/2)] origin-bottom-right"
                        position="90% 20%"
                        shape={SIDE_FLAP_SHAPE.right}
                      />
                      <div className="absolute bottom-(--face) left-(--inset) h-[calc(var(--depth)/2)] w-(--top-w) [transform:translateZ(calc(var(--depth)*-1))] transform-3d">
                        <Flap
                          className="flap-back absolute inset-0 origin-bottom"
                          position="50% 0%"
                          outerOnBack
                        />
                      </div>
                    </div>
                  </div>
                  <div
                    aria-hidden="true"
                    className="hero-beam pointer-events-none invisible absolute bottom-[72%] left-[-40%] h-[95%] w-[180%] origin-bottom bg-[radial-gradient(ellipse_at_50%_100%,rgb(255_226_140/0.95),rgb(253_183_26/0.5)_38%,transparent_72%)]"
                    style={{ clipPath: "polygon(32% 100%, 68% 100%, 100% 0%, 0% 0%)" }}
                  />
                  <div className="pointer-events-none absolute inset-x-[-50%] bottom-[3%] flex h-[115%] justify-center">
                    <div
                      className="hero-loaf relative h-full shrink-0 origin-bottom"
                      style={{ aspectRatio: HERO_ART.loaf.aspect }}
                    >
                      <div aria-hidden="true" className="hero-steam invisible absolute inset-0">
                        {["left-[18%]", "left-[42%]", "left-[62%]"].map((position) => (
                          <Steam
                            key={position}
                            className={`steam-wisp absolute bottom-[62%] h-[78%] w-auto ${position}`}
                          />
                        ))}
                      </div>
                      {(["l", "r"] as const).map((side) => (
                        <div
                          key={side}
                          className={`loaf-half-${side} absolute inset-y-0 w-1/2 overflow-hidden will-change-transform ${
                            side === "l"
                              ? "left-0 origin-bottom-right"
                              : "right-0 origin-bottom-left"
                          }`}
                        >
                          <LoafCrumb side={side} />
                          <div
                            className={`loaf-crust-${side} absolute inset-0 ${
                              side === "l" ? "origin-left" : "origin-right"
                            }`}
                          >
                            <LoafCrust side={side} />
                          </div>
                        </div>
                      ))}
                      <div
                        aria-hidden="true"
                        className="hero-seam invisible absolute top-[3%] bottom-[2%] left-[calc(50%-3px)] w-1.5 origin-top rounded-pill bg-[#fff3c9] shadow-[0_0_30px_12px_rgb(253_183_26/0.85)]"
                      />
                    </div>
                  </div>
                  <div className="hero-box absolute bottom-0 left-(--face-left) h-(--face) w-(--face-w) drop-shadow-[0_18px_22px_rgb(75_42_26/0.3)]">
                    <BoxFace product={HERO.box.product} />
                  </div>
                  <div
                    aria-hidden="true"
                    className={`hero-box pointer-events-none absolute inset-0 ${BOX_VIEW}`}
                  >
                    <div className="absolute inset-0 transform-3d">
                      <Flap
                        className="flap-front absolute bottom-(--face) left-(--inset) h-[calc(var(--depth)/2)] w-(--top-w) origin-bottom"
                        position="50% 100%"
                      />
                      <div className="absolute bottom-(--face) left-(--inset) h-(--ribbon) w-(--top-w) origin-bottom [transform:translateZ(calc((var(--depth)-var(--ribbon))/-2))_translateY(-1px)_rotateX(90deg)] transform-3d">
                        <RibbonTop className="ribbon-top size-full" />
                      </div>
                    </div>
                  </div>
                  <div className="hero-bow absolute bottom-[46.6%] left-[27%] h-[39.1%] w-[46%] origin-[50%_33.6%]">
                    <div className="hero-bow-sway size-full origin-[50%_33.6%]">
                      <BowArt />
                    </div>
                  </div>
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-[72%] left-1/2"
                  >
                    {Array.from({ length: DUST_COUNT }, (_, index) => (
                      <span
                        key={index}
                        className={`hero-dust invisible absolute -top-1 -left-1 rounded-full bg-gold shadow-[0_0_10px_3px_rgb(253_183_26/0.65)] ${
                          index % 3 === 0 ? "size-2" : "size-1.5"
                        }`}
                      />
                    ))}
                  </div>
                  <button
                    type="button"
                    aria-label={HERO.shake}
                    className="hero-shake-button absolute inset-[-6%] z-10 rounded-card motion-reduce:hidden"
                  />
                  <button
                    type="button"
                    aria-label={HERO.pull}
                    className="hero-pull absolute bottom-[44%] left-[25%] z-20 h-[44%] w-[50%] cursor-grab touch-none rounded-card select-none focus-visible:outline-gold active:cursor-grabbing motion-reduce:hidden"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-20">
          {HERO_CRUMBS.map((crumb, index) => (
            <div
              key={index}
              data-crumb={index}
              className="hero-crumb invisible absolute top-[52%] left-1/2 aspect-square"
              style={{
                width: `calc(var(--w) * ${crumb.size})`,
                marginLeft: `calc(var(--w) * ${-crumb.size / 2})`,
              }}
            >
              <Crumb art={crumb.art} />
            </div>
          ))}
        </div>
        <BitLayer depth={2} />
        <BitLayer depth={3} />
        <div
          aria-hidden="true"
          className="hero-veil pointer-events-none invisible absolute inset-0 z-32 bg-bg"
        />
        <canvas
          aria-hidden="true"
          className="ribbon-front pointer-events-none absolute inset-0 z-33 size-full"
        />

        <p className="hero-hint relative z-40 mt-3 flex flex-col items-center gap-2 text-label font-semibold tracking-[0.14em] text-fg/80 uppercase motion-reduce:invisible">
          {HERO.hint}
          <span aria-hidden="true" className="block h-6 w-px overflow-hidden bg-fg/15">
            <span className="block size-full animate-hint bg-fg" />
          </span>
        </p>

        <div
          aria-hidden="true"
          className="absolute top-1/2 right-(--gutter) z-40 h-24 w-0.5 -translate-y-1/2 overflow-hidden rounded-pill bg-gold/35 motion-reduce:hidden max-dk:hidden"
        >
          <div className="hero-progress size-full origin-top scale-y-0 bg-ribbon" />
        </div>
      </div>

      <button
        type="button"
        className="hero-skip invisible fixed right-(--gutter) bottom-[calc(1rem+env(safe-area-inset-bottom))] z-60 rounded-sm px-1 text-[11px] font-medium text-fg/65 underline-offset-4 hover:text-fg hover:underline focus-visible:text-fg focus-visible:underline"
      >
        <span className="hidden hover-mouse:inline">{HERO.skip.pointer}</span>
        <span className="hover-mouse:hidden">{HERO.skip.touch}</span>
      </button>
    </section>
  );
}
