import type Lenis from "lenis";

const GLIDE_EDGE = 0.12;

function steadyEase(t: number) {
  const speed = 1 / (1 - GLIDE_EDGE);
  if (t < GLIDE_EDGE) return (speed * t * t) / (2 * GLIDE_EDGE);
  if (t > 1 - GLIDE_EDGE) return 1 - (speed * (1 - t) ** 2) / (2 * GLIDE_EDGE);
  return speed * (t - GLIDE_EDGE / 2);
}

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
  lenis.scrollTo(top, { duration, easing: steadyEase });
}
