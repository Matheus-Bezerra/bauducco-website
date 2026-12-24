import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import { HERO_ART } from "@/data/hero-art.generated";
import { BRAND_LOGO } from "@/data/site";
import type { HeroBitKind } from "@/data/types";

const TAPER = "polygon(7% 0%, 93% 0%, 100% 100%, 0% 100%)";

type ArtImage = { src: string; width: number; height: number };

function Art({
  image,
  className,
  style,
}: {
  image: ArtImage;
  className: string;
  style?: CSSProperties;
}) {
  return (
    <Image
      src={image.src}
      width={image.width}
      height={image.height}
      alt=""
      unoptimized
      loading="eager"
      draggable={false}
      className={`select-none ${className}`}
      style={style}
    />
  );
}

function texture(position: string): CSSProperties {
  return {
    backgroundImage: `url(${HERO_ART.texture.src})`,
    backgroundSize: "cover",
    backgroundPosition: position,
  };
}

export function BoxFace({ product }: { product: string }) {
  return (
    <div className="absolute inset-0" style={{ clipPath: TAPER }}>
      <div className="absolute inset-0" style={texture("22% 60%")} />
      <div className="absolute inset-0 bg-linear-to-r from-chocolate/25 via-transparent to-chocolate/30" />
      <div className="absolute inset-0 bg-linear-to-b from-chocolate/30 via-transparent via-18% to-chocolate/15" />
      <div className="absolute inset-x-0 top-[33%] flex flex-col items-center gap-[calc(var(--w)*0.012)]">
        <Image
          src={BRAND_LOGO.src}
          width={BRAND_LOGO.width}
          height={BRAND_LOGO.height}
          alt=""
          unoptimized
          loading="eager"
          draggable={false}
          className="h-auto w-[44%] drop-shadow-[0_1px_1px_rgb(75_42_26/0.35)] select-none"
        />
        <span className="font-display text-[calc(var(--w)*0.07)] leading-none font-black tracking-[0.16em] text-chocolate uppercase">
          {product}
        </span>
      </div>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="glint-sweep absolute inset-y-0 -left-1/3 w-1/4 -skew-x-12 bg-linear-to-r from-transparent via-white/45 to-transparent" />
      </div>
    </div>
  );
}

function FlapOuter({ position }: { position: string }) {
  return (
    <div className="absolute inset-0" style={texture(position)}>
      <div className="absolute inset-0 bg-linear-to-b from-white/18 to-chocolate/10" />
    </div>
  );
}

function FlapInner() {
  return (
    <div className="absolute inset-0 bg-linear-to-b from-cream to-cream-deep">
      <div className="absolute inset-0 bg-linear-to-t from-chocolate/15 to-transparent" />
    </div>
  );
}

export function Flap({
  className,
  position,
  outerOnBack = false,
  shape,
}: {
  className: string;
  position: string;
  outerOnBack?: boolean;
  shape?: string;
}) {
  const faces: [ReactNode, ReactNode] = outerOnBack
    ? [<FlapInner key="inner" />, <FlapOuter key="outer" position={position} />]
    : [<FlapOuter key="outer" position={position} />, <FlapInner key="inner" />];
  return (
    <div className={`transform-3d ${className}`}>
      <div className="absolute inset-0 backface-hidden" style={{ clipPath: shape }}>
        {faces[0]}
      </div>
      <div className="absolute inset-0 rotate-x-180 backface-hidden" style={{ clipPath: shape }}>
        {faces[1]}
      </div>
    </div>
  );
}

export function BoxInterior({ className }: { className: string }) {
  return (
    <div
      className={`bg-[radial-gradient(ellipse_at_50%_55%,rgb(38_18_8),rgb(92_52_18)_62%,rgb(176_120_36))] ${className}`}
    />
  );
}

export function RibbonTop({ className }: { className: string }) {
  return (
    <div
      className={className}
      style={{
        backgroundImage: `url(${HERO_ART.ribbonH.src})`,
        backgroundSize: "100% 100%",
      }}
    />
  );
}

const BOW_PARTS = [
  {
    name: "tail-l",
    clip: "polygon(42.5% 36%, 32.2% 43%, 26.4% 49%, 15.5% 51.7%, 0% 64%, 0% 100%, 45% 100%, 45% 44%)",
  },
  {
    name: "tail-r",
    clip: "polygon(57.5% 36%, 67.8% 43%, 73.6% 49%, 84.5% 51.7%, 100% 64%, 100% 100%, 55% 100%, 55% 44%)",
  },
  {
    name: "loop-l",
    clip: "polygon(0% 0%, 46% 0%, 45% 36%, 42.5% 36%, 32.2% 43%, 26.4% 49%, 15.5% 51.7%, 0% 51.7%)",
  },
  {
    name: "loop-r",
    clip: "polygon(100% 0%, 54% 0%, 55% 36%, 57.5% 36%, 67.8% 43%, 73.6% 49%, 84.5% 51.7%, 100% 51.7%)",
  },
  { name: "knot", clip: "inset(21.5% 41.8% 54.5% 41.8% round 6%)" },
] as const;

export function BowArt() {
  const mask = `url(${HERO_ART.bow.src}) center / contain no-repeat`;
  return (
    <div className="relative size-full drop-shadow-[0_8px_10px_rgb(28_13_7/0.4)]">
      {BOW_PARTS.map((part) => (
        <div key={part.name} className={`bow-${part.name} absolute inset-0 origin-[50%_33.6%]`}>
          <Art
            image={HERO_ART.bow}
            className="size-full object-contain"
            style={{ clipPath: part.clip }}
          />
        </div>
      ))}
      <div
        aria-hidden="true"
        className="bow-sheen-mask absolute inset-0 overflow-hidden"
        style={{ mask, WebkitMask: mask }}
      >
        <div className="bow-sheen absolute inset-y-0 -left-1/2 w-1/3 -skew-x-12 bg-linear-to-r from-transparent via-white/55 to-transparent" />
      </div>
    </div>
  );
}

export function Crumb({ art }: { art: number }) {
  return <Art image={HERO_ART.crumbs[art]} className="size-full object-contain" />;
}

export function Steam({ className }: { className: string }) {
  return <Art image={HERO_ART.steam} className={`max-w-none ${className}`} />;
}

export function LoafCrumb({ side }: { side: "l" | "r" }) {
  return (
    <Image
      src={HERO_ART.loaf.cut.src}
      width={HERO_ART.loaf.cut.width}
      height={HERO_ART.loaf.cut.height}
      alt=""
      unoptimized
      loading="eager"
      draggable={false}
      className="loaf-crumb absolute top-0 h-full w-[200%] max-w-none select-none"
      style={{ left: side === "l" ? "0%" : "-100%" }}
    />
  );
}

export function LoafCrust({ side }: { side: "l" | "r" }) {
  const fraction = HERO_ART.loaf.wholeFraction;
  return (
    <Image
      src={HERO_ART.loaf.whole.src}
      width={HERO_ART.loaf.whole.width}
      height={HERO_ART.loaf.whole.height}
      alt=""
      unoptimized
      loading="eager"
      draggable={false}
      className="absolute top-0 h-full max-w-none select-none"
      style={{
        width: `${fraction * 200}%`,
        left: side === "l" ? `${(1 - fraction) * 100}%` : `${-fraction * 100}%`,
      }}
    />
  );
}

export function Bit({ kind }: { kind: HeroBitKind }) {
  const bit = HERO_ART.bits[kind];
  return (
    <Image
      src={bit.src}
      width={bit.width}
      height={bit.height}
      alt=""
      unoptimized
      loading="eager"
      draggable={false}
      sizes="80px"
      className="size-full object-contain drop-shadow-[0_3px_4px_rgb(75_42_26/0.28)]"
    />
  );
}
