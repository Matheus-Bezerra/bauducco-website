"use client";

import Image from "next/image";
import { useMemo, useRef, useState, type CSSProperties, type FormEvent } from "react";
import { Magnetic } from "@/components/Magnetic";
import { Words } from "@/components/Words";
import { CARD, CARD_MESSAGES, CARD_TEAM_LINE } from "@/data/card";
import { CARD_ART } from "@/data/card-art.generated";
import { TEAM_ORDER, TEAMS } from "@/data/teams";
import { THEMES } from "@/data/themes";
import { cleanName, setGuest, useGuest } from "@/lib/guest";
import { themeStyle } from "@/lib/theme";
import { CARD_SIZE, STENCIL } from "./card-scene";
import { useCardMotion } from "./useCardMotion";

const percent = (value: number, total: number) => `${(value / total) * 100}%`;

const STENCIL_PLACE: CSSProperties = {
  left: percent(STENCIL.x, CARD_SIZE.width),
  top: percent(STENCIL.y, CARD_SIZE.height),
  width: percent(STENCIL.width, CARD_SIZE.width),
  height: percent(STENCIL.height, CARD_SIZE.height),
};
const { bowl } = CARD_ART.sieve;
const SIEVE_PLACE: CSSProperties = {
  aspectRatio: CARD_ART.sieve.width / CARD_ART.sieve.height,
  marginLeft: `${-46 * bowl.x}%`,
  marginTop: `${(-46 * bowl.y * CARD_ART.sieve.height) / CARD_ART.sieve.width}%`,
  transformOrigin: `${bowl.x * 100}% ${bowl.y * 100}%`,
};

type Notice = "" | "saved" | "failed";

export function Card() {
  const root = useRef<HTMLElement>(null);
  const { name, team } = useGuest();
  const [message, setMessage] = useState<string>(CARD_MESSAGES[0]);
  const [notice, setNotice] = useState<Notice>("");
  const clean = cleanName(name);
  const content = useMemo(() => ({ name: clean, team, message }), [clean, team, message]);
  const { loaded, done, sweep, save } = useCardMotion(root, content);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setNotice("");
    try {
      if (await save()) setNotice("saved");
    } catch {
      setNotice("failed");
    }
  };

  const line = CARD_TEAM_LINE[team];
  const description = clean
    ? `${CARD.preview}: ${CARD.greeting}. ${clean} ${line.named}. ${message}`
    : `${CARD.preview}: ${CARD.greeting}. ${line.plain}. ${message}`;

  return (
    <section
      ref={root}
      id={CARD.id}
      aria-labelledby="cartao-titulo"
      style={themeStyle(THEMES.night)}
      className="relative isolate overflow-hidden bg-bg text-fg"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-cover bg-center"
        style={{ backgroundImage: `url(${CARD_ART.table.src})` }}
      />
      <div
        aria-hidden="true"
        className="card-dawn pointer-events-none absolute inset-0 -z-10 bg-cream motion-reduce:hidden"
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 -z-10 h-48 bg-linear-to-b from-transparent to-bg"
      />
      <div className="mx-auto grid max-w-300 gap-x-[6vw] gap-y-8 px-(--gutter) pt-24 pb-20 dk:min-h-svh dk:grid-cols-[minmax(0,1fr)_auto] dk:grid-rows-[1fr_auto_auto_1fr] dk:py-16">
        <div className="dk:row-start-2">
          <h2
            id="cartao-titulo"
            className="max-w-[12ch] font-display text-title leading-display font-extrabold tracking-display"
          >
            <Words text={CARD.title} className="card-word" />
          </h2>
          <p className="card-item mt-4 max-w-[40ch] text-fg/85">{CARD.text}</p>
        </div>

        <div className="flex flex-col items-center gap-5 dk:col-start-2 dk:row-span-4 dk:row-start-1 dk:justify-center">
          <div className="card-stage relative aspect-4/5 w-[min(82vw,calc(66svh*0.8))] touch-pan-y select-none dk:w-[min(38vw,calc(76svh*0.8))]">
            <div
              aria-hidden="true"
              className="card-shadow absolute inset-x-[3%] top-[6%] -bottom-[4%] rounded-3xl bg-black/70 blur-2xl"
            />
            <div className="card-drop absolute inset-0 perspective-[1400px]">
              <div className="card-tilt size-full transform-3d">
                <div className="card-flip relative size-full transform-3d">
                  <canvas
                    role="img"
                    aria-label={description}
                    className="card-canvas size-full rounded-[2.2%]"
                  />
                  <canvas
                    aria-hidden="true"
                    className="card-stencil pointer-events-none absolute origin-top motion-reduce:hidden"
                    style={STENCIL_PLACE}
                  />
                </div>
              </div>
            </div>
            <canvas
              aria-hidden="true"
              className="card-air pointer-events-none absolute -top-[20%] -left-[20%] h-[140%] w-[140%] max-w-none"
            />
            <div
              aria-hidden="true"
              className="card-sieve absolute top-0 left-0 w-[46%] cursor-grab touch-none active:cursor-grabbing motion-reduce:hidden"
              style={SIEVE_PLACE}
            >
              <Image
                src={CARD_ART.sieve.src}
                width={CARD_ART.sieve.width}
                height={CARD_ART.sieve.height}
                alt=""
                unoptimized
                draggable={false}
                className="card-sieve-art h-auto w-full drop-shadow-[0_18px_14px_rgb(0_0_0/0.45)]"
              />
            </div>
          </div>
          <div className="card-item flex min-h-12 flex-wrap items-center justify-center gap-x-5 gap-y-2 motion-reduce:hidden">
            <p className={`text-sm text-fg/85 ${done ? "hidden" : ""}`}>{CARD.hint}</p>
            <button
              type="button"
              onClick={sweep}
              disabled={!loaded}
              className="inline-flex h-12 items-center rounded-pill border border-fg/40 px-6 text-sm font-semibold transition-colors duration-300 focus-visible:outline-gold hover-mouse:hover:border-fg"
            >
              {done ? CARD.again : CARD.sprinkle}
            </button>
          </div>
        </div>

        <form onSubmit={submit} className="flex max-w-lg flex-col gap-6 dk:row-start-3">
          <label className="card-item block">
            <span className="text-sm font-semibold">{CARD.name.label}</span>
            <input
              type="text"
              value={name}
              maxLength={CARD.name.max}
              placeholder={CARD.name.placeholder}
              autoComplete="given-name"
              autoCapitalize="words"
              spellCheck={false}
              enterKeyHint="done"
              onChange={(event) => setGuest({ name: event.target.value })}
              onKeyDown={(event) => {
                if (event.key !== "Enter" || event.nativeEvent.isComposing) return;
                event.preventDefault();
                event.currentTarget.blur();
                sweep();
              }}
              className="mt-1 block h-14 w-full border-b-2 border-fg/40 bg-transparent font-display text-3xl font-extrabold tracking-display caret-gold outline-none placeholder:text-fg/60 focus:border-gold"
            />
          </label>

          <fieldset className="card-item">
            <legend className="mb-2 text-sm font-semibold">{CARD.team}</legend>
            <div className="grid grid-cols-2 gap-2">
              {TEAM_ORDER.map((id) => (
                <label
                  key={id}
                  className="flex h-12 cursor-pointer items-center justify-center rounded-pill border border-fg/40 text-sm font-semibold transition-colors duration-300 has-checked:border-gold has-checked:bg-gold has-checked:text-chocolate has-focus-visible:outline-2 has-focus-visible:outline-offset-3 has-focus-visible:outline-gold"
                >
                  <input
                    type="radio"
                    name="time"
                    value={id}
                    checked={team === id}
                    onChange={() => setGuest({ team: id })}
                    className="sr-only"
                  />
                  {TEAMS[id].product}
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset className="card-item">
            <legend className="mb-1 text-sm font-semibold">{CARD.message}</legend>
            {CARD_MESSAGES.map((option) => (
              <label
                key={option}
                className="group flex min-h-11 cursor-pointer items-center gap-3 rounded-sm text-fg/80 transition-colors duration-300 has-checked:text-fg has-focus-visible:outline-2 has-focus-visible:outline-gold"
              >
                <input
                  type="radio"
                  name="mensagem"
                  value={option}
                  checked={message === option}
                  onChange={() => setMessage(option)}
                  className="sr-only"
                />
                <span
                  aria-hidden="true"
                  className="grid size-5 shrink-0 place-items-center rounded-full border-2 border-fg/50 group-has-checked:border-gold"
                >
                  <span className="size-2.5 scale-0 rounded-full bg-gold transition-transform duration-300 group-has-checked:scale-100" />
                </span>
                {option}
              </label>
            ))}
          </fieldset>

          <div className="card-item flex flex-wrap items-center gap-4">
            <Magnetic>
              <button
                type="submit"
                disabled={!loaded}
                className="inline-flex h-14 items-center rounded-pill bg-gold px-8 font-semibold text-chocolate transition-colors duration-300 focus-visible:outline-gold hover-mouse:hover:bg-cream"
              >
                {CARD.save}
              </button>
            </Magnetic>
            <p role="status" className="text-sm text-fg/85">
              {notice ? CARD[notice] : done && <span className="sr-only">{CARD.ready}</span>}
            </p>
          </div>
        </form>
      </div>
    </section>
  );
}
