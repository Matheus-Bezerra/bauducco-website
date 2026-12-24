import { ArrowUpRightIcon } from "@/components/Icons";
import { EXTERNAL } from "@/data/links";
import { FOOTER, NOTICE } from "@/data/site";
import { THEMES } from "@/data/themes";
import { themeStyle } from "@/lib/theme";
import { SnowGreeting } from "./SnowGreeting";

export function Footer() {
  return (
    <footer
      style={themeStyle(THEMES.night)}
      className="relative isolate overflow-hidden bg-bg pt-28 pb-[calc(1.5rem+env(safe-area-inset-bottom))] text-fg dk:flex dk:min-h-svh dk:flex-col dk:justify-between dk:pt-32"
    >
      <SnowGreeting />
      <div className="mt-14 px-(--gutter)">
        <div
          role="note"
          className="flex flex-col gap-x-12 gap-y-3 dk:flex-row dk:items-end dk:justify-between"
        >
          <div className="max-w-xl leading-relaxed">
            <strong className="block font-semibold text-accent">{NOTICE.title}</strong>
            <p className="mt-1 text-fg/85">{NOTICE.text}</p>
          </div>
          <a
            href={NOTICE.link.href}
            {...EXTERNAL}
            className="inline-flex min-h-11 items-center gap-1 self-start rounded-sm font-semibold text-accent underline decoration-accent/40 transition-[text-decoration-color] duration-300 hover:decoration-accent focus-visible:outline-accent dk:self-end"
          >
            {NOTICE.link.label}
            <span className="sr-only"> {NOTICE.newTab}</span>
            <ArrowUpRightIcon className="size-3.5" />
          </a>
        </div>
        <div className="mt-6 flex flex-wrap justify-between gap-x-8 gap-y-2 border-t border-fg/15 pt-5 text-sm text-fg/80">
          <span>{FOOTER.credit}</span>
          <span>{FOOTER.rights}</span>
        </div>
      </div>
    </footer>
  );
}
