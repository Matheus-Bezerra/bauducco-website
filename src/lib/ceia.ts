import type { CeiaCopy, CeiaUnit } from "@/data/types";

export type CeiaSegment = { unit: CeiaUnit; value: number };

export type CeiaState =
  { kind: "countdown"; segments: CeiaSegment[] } | { kind: "natal" } | { kind: "festas" };

const MINUTE = 60_000;

const HOUR = 3_600_000;

function localTime(copy: CeiaCopy, year: number, day: number, hour: number): number {
  const { month, utcOffsetHours } = copy.calendar;
  return Date.UTC(year, month - 1, day, hour) - utcOffsetHours * HOUR;
}

export function ceiaState(copy: CeiaCopy, now: number): CeiaState {
  const { ceiaDay, ceiaHour, festasDay, utcOffsetHours } = copy.calendar;
  const year = new Date(now + utcOffsetHours * HOUR).getUTCFullYear();
  const start = localTime(copy, year, ceiaDay, ceiaHour);
  if (now >= localTime(copy, year, festasDay, 0)) return { kind: "festas" };
  if (now >= start) return { kind: "natal" };

  const totalMinutes = Math.ceil((start - now) / MINUTE);
  const days = Math.floor(totalMinutes / 1440);
  const hours = Math.floor((totalMinutes % 1440) / 60);
  const minutes = totalMinutes % 60;

  const segments: CeiaSegment[] =
    days > 0
      ? [
          { unit: "days", value: days },
          { unit: "hours", value: hours },
        ]
      : [
          { unit: "hours", value: hours },
          { unit: "minutes", value: minutes },
        ];
  return { kind: "countdown", segments };
}

export function formatSegment(copy: CeiaCopy, segment: CeiaSegment): string {
  const digits =
    segment.unit === "days" ? String(segment.value) : String(segment.value).padStart(2, "0");
  return `${digits}${copy.units[segment.unit]}`;
}

export function spokenCountdown(copy: CeiaCopy, segments: CeiaSegment[]): string {
  const parts = segments
    .filter((segment) => segment.value > 0)
    .map((segment) => {
      const [one, many] = copy.spoken[segment.unit];
      return `${segment.value} ${segment.value === 1 ? one : many}`;
    });
  return `${copy.before} ${parts.join(` ${copy.spoken.and} `)} ${copy.after}`;
}
