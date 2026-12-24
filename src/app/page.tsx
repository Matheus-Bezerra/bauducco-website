import { Card } from "@/components/card/Card";
import { Catalog } from "@/components/catalog/Catalog";
import { Fermentation } from "@/components/fermentation/Fermentation";
import { Hero } from "@/components/hero/Hero";
import { Teams } from "@/components/teams/Teams";

export default function Home() {
  return (
    <>
      <Hero />
      <Teams />
      <Fermentation />
      <Catalog />
      <Card />
    </>
  );
}
