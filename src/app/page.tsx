import { PREVIEW } from "@/data/preview";

export default function Home() {
  return (
    <section className="grid min-h-svh place-content-center gap-6 px-(--gutter) text-center">
      <h1 className="mx-auto max-w-[14ch] font-display text-display leading-display font-black tracking-display">
        {PREVIEW.title}
      </h1>
      <p className="mx-auto max-w-[48ch] text-lead text-fg/80">{PREVIEW.note}</p>
    </section>
  );
}
