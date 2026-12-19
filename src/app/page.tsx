import { HERO_STUB, SECTION_STUBS } from "@/data/sections";
import { THEMES } from "@/data/themes";
import { themeStyle } from "@/lib/theme";

export default function Home() {
  return (
    <>
      <section
        id={HERO_STUB.id}
        style={themeStyle(THEMES[HERO_STUB.theme])}
        className="grid min-h-svh place-content-center gap-6 bg-bg px-(--gutter) pt-28 text-center text-fg"
      >
        <h1 className="mx-auto max-w-[14ch] font-display text-display leading-display font-black tracking-display">
          {HERO_STUB.title}
        </h1>
        <p className="mx-auto max-w-[48ch] text-lead text-fg/80">{HERO_STUB.note}</p>
      </section>
      {SECTION_STUBS.map((section) => (
        <section
          key={section.id}
          id={section.id}
          aria-labelledby={`${section.id}-titulo`}
          style={themeStyle(THEMES[section.theme])}
          className="grid min-h-svh place-content-center gap-5 bg-bg px-(--gutter) text-center text-fg"
        >
          <h2
            id={`${section.id}-titulo`}
            className="mx-auto max-w-[16ch] font-display text-title leading-display font-extrabold tracking-display"
          >
            {section.title}
          </h2>
          <p className="mx-auto max-w-[48ch] text-fg/80">{section.note}</p>
        </section>
      ))}
    </>
  );
}
