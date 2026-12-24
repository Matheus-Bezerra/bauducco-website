"use client";

import Image from "next/image";
import { useRef, type CSSProperties } from "react";
import { FERMENTATION, FERMENTATION_STAGES, FERMENTATION_TEXT } from "@/data/fermentation";
import { FERMENTATION_ART } from "@/data/fermentation-art.generated";
import { THEMES } from "@/data/themes";
import { themeStyle } from "@/lib/theme";
import { CANVAS_BOX } from "./dough-canvas";
import { useFermentationMotion } from "./useFermentationMotion";

const FRAME_SIZES = {
  "--dough": "min(44svh, 32vw)",
  "--dough-mobile": "min(32svh, 62vw)",
} as CSSProperties;
const CANVAS_PLACE: CSSProperties = {
  width: "100vw",
  height: `${CANVAS_BOX.height * 100}%`,
  left: "calc(50% - 50vw)",
  bottom: `${-CANVAS_BOX.floor * 100}%`,
};
const EMBERS = Array.from({ length: 18 }, (_, index) => ({
  left: `${6 + ((index * 37) % 88)}%`,
  size: 4 + (index % 3) * 2,
}));
const { stages, cloth } = FERMENTATION_ART;

function Letters({ text }: { text: string }) {
  return Array.from(text, (letter, index) =>
    letter === " " ? (
      <span key={index} className="inline-block w-[0.26em]" />
    ) : (
      <span key={index} className="dough-letter inline-block will-change-transform">
        {letter}
      </span>
    ),
  );
}

function Track() {
  return (
    <div
      aria-hidden="true"
      className="dough-track absolute inset-y-0 left-0 flex w-max font-display leading-none font-black tracking-display whitespace-nowrap will-change-transform"
    >
      <div className="relative flex shrink-0 pr-[70vw] pl-(--gutter)">
        <p className="dough-title mt-[44svh] text-[19vw] dk:mt-[33svh] dk:text-[9vw]">
          <Letters text={FERMENTATION.title} />
        </p>
        <p className="dough-quote mt-[50svh] ml-[45vw] text-[6vw] font-extrabold dk:mt-[43svh] dk:ml-[24vw] dk:text-[2.6vw]">
          <Letters text={FERMENTATION_TEXT.text} />
        </p>
      </div>
      <div className="relative shrink-0">
        <div className="absolute inset-y-0 right-0 left-1/2 bg-cream" />
        <div
          style={themeStyle(THEMES.night)}
          className="dough-oven relative z-10 h-full overflow-hidden rounded-t-[50%_90%] bg-bg px-[60vw] text-fg dk:px-[42vw]"
        >
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_108%,#f2a100,#b4470f_26%,#4a1a08_52%,transparent_76%)]" />
          {EMBERS.map((ember, index) => (
            <span
              key={index}
              className="dough-ember absolute bottom-[6%] rounded-full bg-gold opacity-0"
              style={{ left: ember.left, width: ember.size, height: ember.size }}
            />
          ))}
          <p className="relative mt-[44svh] text-[13vw] dk:mt-[35svh] dk:text-[6.5vw]">
            <Letters text={FERMENTATION.oven} />
          </p>
        </div>
      </div>
      <div
        style={themeStyle(THEMES.cream)}
        className="dough-table relative w-screen shrink-0 bg-bg text-fg"
      >
        <div
          className="absolute right-0 bottom-0 -left-[60vw] h-[34svh] bg-top bg-repeat-x"
          style={{ backgroundImage: `url(${cloth.src})`, backgroundSize: "auto 43svh" }}
        />
        <p className="absolute top-[24svh] right-0 w-screen text-center text-[11vw] dk:top-[30svh] dk:text-[5vw]">
          {FERMENTATION.table.map((line, index) => (
            <span key={line} className="max-dk:block">
              {index > 0 && <span className="inline-block w-[0.26em] max-dk:hidden" />}
              <Letters text={line} />
            </span>
          ))}
        </p>
      </div>
    </div>
  );
}

function StillStages() {
  const images = [stages.raw, stages.risen, stages.baking, stages.baked];
  return (
    <div className="hidden px-(--gutter) py-28 motion-reduce:block">
      <p aria-hidden="true" className="font-display text-title leading-display font-black">
        {FERMENTATION.title}
      </p>
      <p aria-hidden="true" className="mt-5 max-w-[48ch] text-lead">
        {FERMENTATION_TEXT.text}
      </p>
      <ol className="mt-14 grid items-end gap-10 dk:grid-cols-4">
        {FERMENTATION_STAGES.map((stage, index) => (
          <li key={stage.id} className="grid justify-items-center gap-5 text-center">
            <Image
              src={images[index].src}
              width={images[index].width}
              height={images[index].height}
              alt=""
              unoptimized
              className="h-auto w-56 max-w-full"
            />
            <span className="font-display text-2xl font-extrabold">{stage.label}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

export function Fermentation() {
  const root = useRef<HTMLElement>(null);
  useFermentationMotion(root);
  const fallbacks = [stages.raw, stages.risen, stages.baking, stages.baked];

  return (
    <section
      ref={root}
      id={FERMENTATION.id}
      aria-labelledby="fermentacao-titulo"
      style={themeStyle(THEMES.gold)}
      className="relative h-[540svh] bg-bg text-fg motion-reduce:h-auto"
    >
      <h2 id="fermentacao-titulo" className="sr-only">
        {FERMENTATION.title}
      </h2>
      <p className="sr-only">{FERMENTATION_TEXT.text}</p>
      <StillStages />
      <div
        style={FRAME_SIZES}
        className="dough-frame sticky top-0 h-svh overflow-hidden motion-reduce:hidden"
      >
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_62%,#ffd566,var(--bg)_58%)]" />
        <Track />
        <div className="pointer-events-none absolute bottom-[24svh] left-1/2 z-20 size-(--dough-mobile) -translate-x-1/2 dk:bottom-[20svh] dk:size-(--dough)">
          <span role="img" aria-label={FERMENTATION.artLabel} className="sr-only" />
          <div
            aria-hidden="true"
            className="dough-shadow absolute inset-x-0 -bottom-[3.5%] h-[8%] rounded-[50%] bg-chocolate/45 blur-lg"
          />
          {fallbacks.map((image) => (
            <Image
              key={image.src}
              src={image.src}
              width={image.width}
              height={image.height}
              alt=""
              unoptimized
              draggable={false}
              className="dough-fallback absolute inset-0 size-full object-contain object-bottom opacity-0"
            />
          ))}
          <canvas
            aria-hidden="true"
            className="dough-canvas absolute max-w-none"
            style={CANVAS_PLACE}
          />
        </div>
        <button
          type="button"
          aria-label={FERMENTATION.poke}
          className="dough-poke absolute bottom-[24svh] left-1/2 z-20 size-(--dough-mobile) -translate-x-1/2 touch-pan-y rounded-card select-none dk:bottom-[20svh] dk:size-(--dough)"
        />
        <nav
          aria-label={FERMENTATION.stagesLabel}
          className="absolute inset-x-0 bottom-[3svh] z-30 flex justify-center px-3"
        >
          <ol className="flex rounded-pill bg-cream p-1 text-chocolate shadow-[0_16px_36px_-20px_rgb(75_42_26/0.5)]">
            {FERMENTATION_STAGES.map((stage) => (
              <li key={stage.id}>
                <button
                  type="button"
                  className="dough-stage h-11 rounded-pill px-3 text-[13px] font-semibold transition-colors duration-300 aria-[current=step]:bg-chocolate aria-[current=step]:text-cream dk:px-5 dk:text-sm"
                >
                  {stage.label}
                </button>
              </li>
            ))}
          </ol>
        </nav>
      </div>
    </section>
  );
}
