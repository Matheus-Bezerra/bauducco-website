import Image from "next/image";
import { HERO_ART } from "@/data/hero-art.generated";
import { TEAM_ART } from "@/data/team-art.generated";
import type { TeamBitKind, TeamId } from "@/data/types";

const LOAF = { panettone: HERO_ART.loaf.cut, chocottone: TEAM_ART.loaf } as const;
const BITS = { ...HERO_ART.bits, ...TEAM_ART.bits } as const;

export function TeamLoaf({ team }: { team: TeamId }) {
  const image = LOAF[team];
  return (
    <Image
      src={image.src}
      width={image.width}
      height={image.height}
      alt=""
      unoptimized
      loading="eager"
      draggable={false}
      className="absolute inset-0 size-full select-none"
    />
  );
}

export function TeamBox({ team }: { team: TeamId }) {
  const image = TEAM_ART.boxes[team];
  return (
    <Image
      src={image.src}
      width={image.width}
      height={image.height}
      alt={image.alt}
      unoptimized
      draggable={false}
      className="h-full w-auto max-w-none select-none"
    />
  );
}

export function TeamBitArt({ kind }: { kind: TeamBitKind }) {
  const image = BITS[kind];
  return (
    <Image
      src={image.src}
      width={image.width}
      height={image.height}
      alt=""
      unoptimized
      draggable={false}
      className="size-full object-contain select-none"
    />
  );
}
