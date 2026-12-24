"use client";

import Image from "next/image";
import { useRef, type CSSProperties } from "react";
import { ArrowUpRightIcon } from "@/components/Icons";
import { Magnetic } from "@/components/Magnetic";
import { Words } from "@/components/Words";
import { CATALOG, CATALOG_PRODUCTS } from "@/data/catalog";
import { FERMENTATION_ART } from "@/data/fermentation-art.generated";
import { EXTERNAL, OFFICIAL } from "@/data/links";
import { NOTICE } from "@/data/site";
import { THEMES } from "@/data/themes";
import type { CatalogProduct } from "@/data/types";
import { themeStyle } from "@/lib/theme";
import { useCatalogMotion } from "./useCatalogMotion";

function ProductLink({ product }: { product: CatalogProduct }) {
  const { image } = product;
  return (
    <a
      href={product.href}
      {...EXTERNAL}
      className="catalog-link group flex flex-col items-center rounded-card"
    >
      <span className="catalog-drop relative block w-full perspective-[700px]">
        <span
          aria-hidden="true"
          className="catalog-shadow absolute inset-x-[2%] -bottom-1.5 h-4 rounded-[50%] bg-chocolate/45 blur-md"
        />
        <Image
          src={image.src}
          width={image.width}
          height={image.height}
          alt=""
          unoptimized
          draggable={false}
          className="catalog-art relative h-auto w-full origin-bottom"
        />
      </span>
      <span className="catalog-name mt-24 flex h-16 w-full min-w-28 flex-col items-center text-center text-[13px] leading-snug font-semibold text-balance">
        <span className="decoration-ribbon decoration-2 group-hover:underline">{product.name}</span>
        <ArrowUpRightIcon className="mt-1 size-3.5 shrink-0" />
        <span className="sr-only">{NOTICE.newTab}</span>
      </span>
    </a>
  );
}

export function Catalog() {
  const root = useRef<HTMLElement>(null);
  useCatalogMotion(root);

  return (
    <section
      ref={root}
      id={CATALOG.id}
      aria-labelledby="catalogo-titulo"
      style={themeStyle(THEMES.cream)}
      className="relative overflow-hidden bg-bg pt-28 text-fg"
    >
      <div className="flex flex-col gap-6 px-(--gutter) dk:flex-row dk:items-end dk:justify-between">
        <div>
          <h2
            id="catalogo-titulo"
            className="catalog-title max-w-[16ch] font-display text-title leading-display font-extrabold tracking-display"
          >
            <Words text={CATALOG.title} className="catalog-word" />
          </h2>
          <p className="mt-5 max-w-[44ch] text-fg/80">{CATALOG.text}</p>
        </div>
        <Magnetic>
          <a
            href={OFFICIAL.store}
            {...EXTERNAL}
            className="inline-flex h-12 items-center gap-2 rounded-pill bg-chocolate px-6 text-sm font-semibold text-cream"
          >
            {CATALOG.store}
            <span className="sr-only"> {NOTICE.newTab}</span>
            <ArrowUpRightIcon className="size-4" />
          </a>
        </Magnetic>
      </div>
      <div className="catalog-table relative mt-4 dk:mt-10">
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-57 bg-top bg-repeat-x"
          style={{
            backgroundImage: `url(${FERMENTATION_ART.cloth.src})`,
            backgroundSize: "auto 260px",
          }}
        />
        <ul
          aria-label={CATALOG.listLabel}
          className="relative flex snap-x scroll-px-(--gutter) [scrollbar-width:none] items-end gap-6 overflow-x-auto px-(--gutter) pt-16 pb-6 [--unit:34vw] sm:[--unit:20vw] min-[75rem]:justify-center min-[75rem]:gap-[1.1vw] min-[75rem]:overflow-visible min-[75rem]:[--unit:min(8.6vw,150px)]"
        >
          {CATALOG_PRODUCTS.map((product) => (
            <li
              key={product.id}
              className="flex shrink-0 snap-start flex-col"
              style={{ width: `calc(var(--unit) * ${product.scale})` } as CSSProperties}
            >
              <ProductLink product={product} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
