"use client";

import { useEffect, useState } from "react";
import { NAV } from "@/data/site";

export function NavLinks({ className = "" }: { className?: string }) {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const ids = [NAV.homeHref, ...NAV.links.map((link) => link.href), NAV.cta.href];
    const observer = new IntersectionObserver(
      (entries) => {
        const current = entries.find((entry) => entry.isIntersecting);
        if (current) setActive(`#${current.target.id}`);
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    ids.forEach((id) => {
      const section = document.querySelector(id);
      if (section) observer.observe(section);
    });
    return () => observer.disconnect();
  }, []);

  return (
    <ul className={`items-center gap-8 ${className}`}>
      {NAV.links.map((link) => (
        <li key={link.href} className={link.compact ? "max-[359px]:hidden" : "max-dk:hidden"}>
          <a
            href={link.href}
            aria-current={active === link.href ? "location" : undefined}
            className="group relative inline-flex h-11 items-center rounded-sm text-sm font-semibold"
          >
            {link.label}
            <span
              aria-hidden="true"
              className="absolute inset-x-0 bottom-2 h-0.5 origin-left scale-x-0 rounded-pill bg-ribbon transition-transform duration-500 ease-out-expo group-aria-[current=location]:scale-x-100 hover-mouse:group-hover:scale-x-100"
            />
          </a>
        </li>
      ))}
    </ul>
  );
}
