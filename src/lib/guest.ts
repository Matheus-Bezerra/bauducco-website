import { useSyncExternalStore } from "react";
import type { TeamId } from "@/data/types";

type Guest = { name: string; team: TeamId };

const INITIAL: Guest = { name: "", team: "panettone" };
const listeners = new Set<() => void>();
let guest = INITIAL;

export function setGuest(change: Partial<Guest>) {
  guest = { ...guest, ...change };
  listeners.forEach((listener) => listener());
}

export function cleanName(name: string) {
  return name.trim().replace(/\s+/g, " ");
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useGuest(): Guest {
  return useSyncExternalStore(
    subscribe,
    () => guest,
    () => INITIAL,
  );
}
