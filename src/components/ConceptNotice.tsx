import { EXTERNAL } from "@/data/links";
import { NOTICE } from "@/data/site";
import { ArrowUpRightIcon } from "./Icons";

export function ConceptNotice() {
  return (
    <div className="pointer-events-auto relative z-10 bg-chocolate px-(--gutter) py-2 text-center text-[11.5px] leading-snug text-cream/85 dk:text-xs">
      <p>
        {NOTICE.text}{" "}
        <a
          href={NOTICE.link.href}
          {...EXTERNAL}
          className="inline-flex items-center gap-0.5 font-semibold whitespace-nowrap text-gold underline decoration-gold/40 transition-[text-decoration-color] duration-300 hover:decoration-gold focus-visible:outline-gold"
        >
          {NOTICE.link.label}
          <span className="sr-only"> {NOTICE.newTab}</span>
          <ArrowUpRightIcon className="size-3" />
        </a>
      </p>
    </div>
  );
}
