import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/paths";

// Генерируется один раз при сборке (совместимо с output: "export")
export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/" }, sitemap: `${siteUrl}/sitemap.xml` };
}
