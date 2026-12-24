import { Catalog } from "@/components/catalog/Catalog";
import { Fermentation } from "@/components/fermentation/Fermentation";
import { Hero } from "@/components/hero/Hero";
import { Teams } from "@/components/teams/Teams";
import { SECTION_STUBS } from "@/data/sections";
import { THEMES } from "@/data/themes";
import { themeStyle } from "@/lib/theme";

export default function Home() {
  return (
    <>
      <Hero />
      <Teams />
      <Fermentation />
      <Catalog />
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
