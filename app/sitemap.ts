import type { MetadataRoute } from "next";

const BASE = "https://otimizaconsultoria.org";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/sistema-otimiza", "/trabalhos/mapa-de-potencialidades"].map((p) => ({
    url: `${BASE}${p}`,
  }));
}
