"use client";

import { useRef, type CSSProperties } from "react";
import { BowArt } from "@/components/hero/HeroArt";
import { ArrowUpRightIcon, ChevronIcon } from "@/components/Icons";
import { Magnetic } from "@/components/Magnetic";
import { Words } from "@/components/Words";
import { HERO_ART } from "@/data/hero-art.generated";
import { EXTERNAL } from "@/data/links";
import { NOTICE } from "@/data/site";
import { TEAM_ORDER, TEAMS, TEAMS_SECTION } from "@/data/teams";
import { THEMES } from "@/data/themes";
import type { TeamId } from "@/data/types";
import { themeStyle } from "@/lib/theme";
import { TeamBitArt, TeamBox, TeamLoaf } from "./TeamArt";
import { useTeamsMotion } from "./useTeamsMotion";

const BURST_COUNT = 16;
const FRAME_SIZES = {
  "--loaf": "min(58svh, 46vw)",
  "--loaf-mobile": "min(40svh, 76vw)",
} as CSSProperties;
const LAYER_LIGHT = {
  panettone: "bg-[radial-gradient(ellipse_at_50%_58%,var(--bg2),var(--bg)_65%)]",
  chocottone: "bg-[radial-gradient(ellipse_at_62%_55%,#8a5636,var(--bg2)_48%,var(--bg)_88%)]",
} as const;
const WHISPER_PLACE = {
  panettone: "right-[calc(50%+1.75rem)] justify-items-end text-chocolate",
  chocottone: "left-[calc(50%+1.75rem)] justify-items-start text-cream",
} as const;
const NAME_PLACE = {
  panettone: "left-(--gutter) top-[21%] text-left dk:top-1/2",
  chocottone: "right-(--gutter) bottom-[5%] text-right dk:top-1/2 dk:bottom-auto",
} as const;

function TeamLayer({ team }: { team: TeamId }) {
  const data = TEAMS[team];
  const main = team === "panettone";
  const [before, after] = TEAMS_SECTION.title;
  const title = (
    <>
      <span className="text-right">
        <Words text={before} className="team-title-word" />
      </span>{" "}
      <span className="text-left">
        <Words text={after} className="team-title-word" />
      </span>
    </>
  );
  const titleClass =
    "absolute inset-x-0 top-20 grid grid-cols-2 gap-x-[calc(clamp(30px,3.4vw,52px)+1.75rem)] font-display text-[clamp(1.5rem,7.6vw,2.75rem)] leading-display font-black tracking-display whitespace-nowrap dk:top-24 dk:text-title";
  return (
    <div
      aria-hidden={main ? undefined : true}
      style={themeStyle(THEMES[data.theme])}
      className={`team-layer team-layer-${team} absolute inset-0 isolate overflow-hidden text-fg ${LAYER_LIGHT[team]}`}
    >
      {([1, 2, 3] as const).map((depth) => (
        <div
          key={depth}
          data-depth={depth}
          aria-hidden="true"
          className={`team-depth pointer-events-none absolute inset-0 ${depth === 3 ? "z-20" : ""}`}
        >
          {data.bits.map((bit, index) =>
            bit.depth === depth ? (
              <div
                key={index}
                data-x={bit.x}
                className={`team-bit absolute max-dk:scale-75 ${bit.desktopOnly ? "max-dk:hidden" : ""}`}
                style={{
                  left: `calc(${bit.x * 100}% - ${bit.size / 2}px)`,
                  top: `calc(${bit.y * 100}% - ${bit.size / 2}px)`,
                  width: bit.size,
                  height: bit.size,
                }}
              >
                <div
                  className={`team-idle team-idle-${team} size-full`}
                  data-y={bit.y}
                  data-rotate={bit.rotate}
                  style={{ rotate: `${bit.rotate}deg` }}
                >
                  <TeamBitArt kind={bit.kind} />
                </div>
              </div>
            ) : null,
          )}
        </div>
      ))}

      {main ? (
        <h2 id="times-titulo" className={titleClass}>
          {title}
        </h2>
      ) : (
        <p className={titleClass}>{title}</p>
      )}

      <p
        className={`team-name absolute z-30 font-display text-[clamp(1.5rem,3.7vw,3.5rem)] leading-display font-black tracking-display ${NAME_PLACE[team]}`}
      >
        {data.name.map((word) => (
          <span key={word} className="block">
            {word}
          </span>
        ))}
      </p>

      <div className="absolute inset-x-0 top-[32%] flex justify-center dk:top-[25%]">
        <div
          className="team-loaf relative h-(--loaf-mobile) origin-bottom will-change-transform dk:h-(--loaf)"
          style={{ aspectRatio: HERO_ART.loaf.aspect }}
        >
          <div
            aria-hidden="true"
            className="absolute inset-x-[4%] bottom-[-3%] h-[9%] rounded-[50%] bg-black/35 blur-xl"
          />
          {main && <span role="img" aria-label={TEAMS_SECTION.artLabel} className="sr-only" />}
          <TeamLoaf team={team} />
        </div>
      </div>
    </div>
  );
}

function TeamResult({ team }: { team: TeamId }) {
  const data = TEAMS[team];
  return (
    <div
      style={themeStyle(THEMES[data.theme])}
      className={`team-result team-result-${team} pointer-events-none invisible absolute inset-0 z-30 text-fg`}
    >
      <div className="absolute inset-x-(--gutter) top-20 bottom-6 flex flex-col justify-between text-center dk:inset-y-0 dk:right-auto dk:w-[42vw] dk:justify-center dk:gap-7 dk:text-left">
        <h3
          tabIndex={-1}
          className="team-result-title font-display text-[clamp(2.75rem,6vw,5.5rem)] leading-display font-black tracking-display outline-none"
        >
          <Words text={data.result} className="team-result-word" />
        </h3>
        <div className="flex flex-col gap-5 dk:gap-7">
          <p className="team-result-item mx-auto max-w-[38ch] text-lead leading-relaxed text-fg/85 dk:mx-0">
            {data.text.text}
          </p>
          <div className="team-result-item pointer-events-auto flex flex-wrap items-center justify-center gap-3 dk:justify-start">
            <Magnetic>
              <a
                href={data.store}
                {...EXTERNAL}
                className="inline-flex h-12 items-center gap-2 rounded-pill bg-gold px-6 text-sm font-semibold text-chocolate"
              >
                {TEAMS_SECTION.store}
                <span className="sr-only"> {NOTICE.newTab}</span>
                <ArrowUpRightIcon className="size-4" />
              </a>
            </Magnetic>
            <Magnetic>
              <button
                type="button"
                className="team-again inline-flex h-12 items-center rounded-pill border border-fg/35 px-6 text-sm font-semibold transition-colors duration-300 hover-mouse:hover:border-fg"
              >
                {TEAMS_SECTION.again}
              </button>
            </Magnetic>
          </div>
        </div>
      </div>
      <div className="team-box absolute top-[41%] right-[6%] h-[24svh] drop-shadow-[0_24px_24px_rgb(28_13_7/0.35)] dk:top-[41%] dk:right-[5vw] dk:h-[min(47svh,31vw)]">
        <TeamBox team={team} />
      </div>
    </div>
  );
}

function TeamBurst({ team }: { team: TeamId }) {
  const kinds = TEAMS[team].burst;
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-40">
      {Array.from({ length: BURST_COUNT }, (_, index) => (
        <div
          key={index}
          className={`team-burst-${team} invisible absolute top-[55%] left-1/2 -mt-8 -ml-8 size-16`}
        >
          <TeamBitArt kind={kinds[index % kinds.length]} />
        </div>
      ))}
    </div>
  );
}

export function Teams() {
  const root = useRef<HTMLElement>(null);
  useTeamsMotion(root);

  return (
    <section
      ref={root}
      id={TEAMS_SECTION.id}
      aria-labelledby="times-titulo"
      className="relative h-[150svh] bg-cream motion-reduce:h-svh"
    >
      <div
        className="team-frame sticky top-0 h-svh cursor-grab touch-pan-y overflow-hidden select-none active:cursor-grabbing"
        style={FRAME_SIZES}
      >
        {TEAM_ORDER.map((team) => (
          <TeamLayer key={team} team={team} />
        ))}
        <canvas
          aria-hidden="true"
          className="team-ribbon pointer-events-none absolute inset-0 z-20 size-full"
        />
        <div
          role="slider"
          tabIndex={0}
          aria-label={TEAMS_SECTION.slider}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={50}
          className="team-handle absolute top-[74%] left-0 z-20 -mt-14 -ml-16 h-28 w-32 rounded-card focus-visible:outline-gold dk:top-[84%]"
        >
          <div className="team-bow size-full origin-[50%_33.6%]">
            <BowArt />
          </div>
          <span className="team-chevron absolute top-[34%] -left-8 -mt-3">
            <ChevronIcon className="team-nudge-left size-6 [transform:rotate(180deg)] text-chocolate" />
          </span>
          <span className="team-chevron absolute top-[34%] -right-8 -mt-3">
            <ChevronIcon className="team-nudge-right size-6 text-cream" />
          </span>
          {TEAM_ORDER.map((team, index) => (
            <span
              key={team}
              aria-hidden="true"
              className={`pointer-events-none absolute top-full grid overflow-hidden text-sm font-semibold whitespace-nowrap dk:text-base ${WHISPER_PLACE[team]}`}
            >
              <span className="team-hint [grid-area:1/1]" data-side={index ? -1 : 1}>
                {TEAMS_SECTION.hint[index]}
              </span>
              <span className={`team-almost-${team} [grid-area:1/1]`}>{TEAMS[team].almost}</span>
            </span>
          ))}
        </div>
        {TEAM_ORDER.map((team) => (
          <TeamResult key={team} team={team} />
        ))}
        {TEAM_ORDER.map((team) => (
          <TeamBurst key={team} team={team} />
        ))}
      </div>
    </section>
  );
}
