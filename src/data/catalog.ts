import { CATALOG_ART } from "./catalog-art.generated";
import { OFFICIAL } from "./links";
import type { CatalogProduct } from "./types";

export const CATALOG = {
  id: "catalogo",
  title: "Mais produtos para a sua mesa",
  text: "Escolha um produto para ver na loja oficial da Bauducco.",
  store: "Ir para a loja oficial",
  listLabel: "Produtos de Natal",
} as const;

export const CATALOG_PRODUCTS: CatalogProduct[] = [
  {
    id: "panettone-lata-750g",
    name: "Panettone Lata 750g",
    href: `${OFFICIAL.store}panettone-lata-750g/p`,
    image: CATALOG_ART["panettone-lata-750g"],
    scale: 0.8,
  },
  {
    id: "chocottone-maxi-gotas-450g",
    name: "Chocottone Maxi Gotas 450g",
    href: `${OFFICIAL.store}chocottone-maxi-gotas-450g/p`,
    image: CATALOG_ART["chocottone-maxi-gotas-450g"],
    scale: 0.92,
  },
  {
    id: "panettone-908g",
    name: "Panettone 908g",
    href: `${OFFICIAL.store}panettone-908g/p`,
    image: CATALOG_ART["panettone-908g"],
    scale: 1,
  },
  {
    id: "cesta-15-itens",
    name: "Cesta Bauducco 15 Itens",
    href: `${OFFICIAL.store}emb--cesta-bauducco-15-itens/p`,
    image: CATALOG_ART["cesta-15-itens"],
    scale: 1.15,
  },
  {
    id: "cesta-20-itens",
    name: "Cesta Bauducco 20 Itens",
    href: `${OFFICIAL.store}emb--cesta-bauducco-20-itens/p`,
    image: CATALOG_ART["cesta-20-itens"],
    scale: 1.45,
  },
  {
    id: "cesta-3-itens",
    name: "Cesta Bauducco 3 Itens",
    href: `${OFFICIAL.store}emb--cesta-bauducco-3-itens/p`,
    image: CATALOG_ART["cesta-3-itens"],
    scale: 1.15,
  },
  {
    id: "chocottone-908g",
    name: "Chocottone 908g",
    href: `${OFFICIAL.store}chocottone-908g/p`,
    image: CATALOG_ART["chocottone-908g"],
    scale: 1,
  },
  {
    id: "chocottone-maxi-trufa-450g",
    name: "Chocottone Maxi Trufa 450g",
    href: `${OFFICIAL.store}chocottone-maxi-trufa-450g/p`,
    image: CATALOG_ART["chocottone-maxi-trufa-450g"],
    scale: 0.92,
  },
  {
    id: "chocottone-lata-750g",
    name: "Chocottone Lata 750g",
    href: `${OFFICIAL.store}chocottone-lata-750g/p`,
    image: CATALOG_ART["chocottone-lata-750g"],
    scale: 0.8,
  },
];
