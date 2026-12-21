import type { MetadataRoute } from "next";
import { CAREERS } from "@/lib/data/careers";
import { COUNTRY_GUIDES } from "@/lib/data/countries";
import { SEED_PROGRAMMES } from "@/lib/data/programmes";

export const dynamic = "force-static";
const BASE = "https://avinashdangol.github.io/nextstep";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["/", "/assessment/", "/where-to-study/", "/bachelors/", "/careers/", "/ai-era/", "/masters/", "/study-abroad/", "/advisor/", "/about/",
    ...CAREERS.map((c) => `/careers/${c.slug}/`), ...COUNTRY_GUIDES.map((c) => `/study-abroad/${c.code.toLowerCase()}/`), ...SEED_PROGRAMMES.map((p) => `/masters/${p.id}/`)];
  return paths.map((p) => ({ url: `${BASE}${p}` }));
}
