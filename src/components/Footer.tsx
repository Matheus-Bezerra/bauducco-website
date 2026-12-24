import { EXTERNAL } from "@/data/links";
import { FOOTER, NOTICE } from "@/data/site";
import { THEMES } from "@/data/themes";
import { themeStyle } from "@/lib/theme";
import { ArrowUpRightIcon } from "./Icons";

export function Footer() {
  return (
    <footer
      style={themeStyle(THEMES.night)}
      className="bg-bg px-(--gutter) pt-14 pb-[calc(1.5rem+env(safe-area-inset-bottom))] text-fg"
    >
      <div className="mx-auto max-w-272">
        <div
          role="note"
          className="max-w-xl rounded-card border border-fg/20 p-5 text-sm leading-relaxed text-fg/85"
        >
          <strong className="mb-2 block font-semibold text-accent">{NOTICE.title}</strong>
          <p>{NOTICE.text}</p>
          <a
            href={NOTICE.link.href}
            {...EXTERNAL}
            className="mt-1 inline-flex min-h-11 items-center gap-1 rounded-sm font-semibold text-accent underline decoration-accent/40 transition-[text-decoration-color] duration-300 hover:decoration-accent focus-visible:outline-accent"
          >
            {NOTICE.link.label}
            <span className="sr-only"> {NOTICE.newTab}</span>
            <ArrowUpRightIcon className="size-3.5" />
          </a>
        </div>
        <div className="mt-10 flex flex-wrap justify-between gap-x-8 gap-y-2 border-t border-fg/15 pt-5 text-xs text-fg/75">
          <span>{FOOTER.credit}</span>
          <span>{FOOTER.rights}</span>
        </div>
      </div>
    </footer>
  );
}
