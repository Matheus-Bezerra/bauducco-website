"use client";

import { useSyncExternalStore } from "react";
import { CEIA } from "@/data/ceia";
import { ceiaState, formatSegment, spokenCountdown, type CeiaState } from "@/lib/ceia";
import { StarIcon } from "./Icons";

const MINUTE = 60_000;

function previewTime(): number | null {
  const value = new URLSearchParams(window.location.search).get(CEIA.previewParam);
  if (!value) return null;
  const time = Date.parse(value);
  return Number.isNaN(time) ? null : time;
}

function currentMinute(): number {
  return Math.floor((previewTime() ?? Date.now()) / MINUTE);
}

function serverMinute(): null {
  return null;
}

function subscribe(onChange: () => void) {
  let timer = 0;
  const schedule = () => {
    timer = window.setTimeout(
      () => {
        onChange();
        schedule();
      },
      MINUTE - (Date.now() % MINUTE) + 50,
    );
  };
  schedule();
  document.addEventListener("visibilitychange", onChange);
  return () => {
    window.clearTimeout(timer);
    document.removeEventListener("visibilitychange", onChange);
  };
}

function Roll({ text, className = "" }: { text: string; className?: string }) {
  return (
    <span className="inline-flex overflow-hidden">
      <span key={text} className={`animate-roll ${className}`}>
        {text}
      </span>
    </span>
  );
}

function CountdownText({ state }: { state: CeiaState }) {
  if (state.kind !== "countdown") {
    return (
      <Roll
        text={state.kind === "natal" ? CEIA.natal : CEIA.festas}
        className="font-display text-[15px] font-extrabold dk:text-base"
      />
    );
  }

  return (
    <>
      <span className="sr-only">{spokenCountdown(CEIA, state.segments)}</span>
      <span aria-hidden="true" className="grid leading-tight sm:flex sm:items-baseline sm:gap-1.5">
        <span className="hidden text-chocolate/75 sm:inline">{CEIA.before}</span>
        <span className="flex gap-1 font-semibold tabular-nums">
          {state.segments.map((segment) => (
            <Roll key={segment.unit} text={formatSegment(CEIA, segment)} />
          ))}
        </span>
        <span className="text-[10.5px] text-chocolate/75 sm:text-[length:inherit]">
          {CEIA.after}
        </span>
      </span>
    </>
  );
}

export function Countdown({ className = "" }: { className?: string }) {
  const minute = useSyncExternalStore(subscribe, currentMinute, serverMinute);
  const state = minute === null ? null : ceiaState(CEIA, minute * MINUTE);

  return (
    <p
      className={`flex min-h-8 min-w-0 items-center gap-1.5 text-[13px] whitespace-nowrap min-[360px]:gap-2 dk:text-sm ${className}`}
    >
      <StarIcon className="size-3 shrink-0 animate-spin-slow text-ribbon dk:size-3.5" />
      {state ? <CountdownText state={state} /> : <span className="w-20 dk:w-44" />}
    </p>
  );
}
