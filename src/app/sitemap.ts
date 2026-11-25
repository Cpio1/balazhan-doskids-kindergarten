import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/paths";

// Генерируется один раз при сборке (совместимо с output: "export")
export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: `${siteUrl}/`, changeFrequency: "monthly", priority: 1 }];
}
