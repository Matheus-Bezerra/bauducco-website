import type Lenis from "lenis";

let lenis: Lenis | null = null;
let locked = false;

export function registerLenis(instance: Lenis | null) {
  lenis = instance;
  if (instance && locked) instance.stop();
}

export function lockScroll() {
  locked = true;
  lenis?.stop();
}

export function unlockScroll() {
  locked = false;
  lenis?.start();
}

export function glideTo(top: number, duration: number) {
  if (!lenis) {
    window.scrollTo({ top, behavior: "smooth" });
    return;
  }
  lenis.scrollTo(top, {
    duration,
    easing: (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2),
  });
}
