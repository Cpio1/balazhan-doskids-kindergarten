import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { ogImage } from "@/lib/og";

/**
 * Картинка для соцсетей (Open Graph), /og.png.
 * Рендерится один раз при сборке и сохраняется как обычный PNG-файл —
 * так GitHub Pages отдаёт её с правильным типом image/png.
 */
export const dynamic = "force-static";

const size = { width: ogImage.width, height: ogImage.height };

const unbounded = await readFile(join(process.cwd(), "assets/Unbounded-SemiBold.ttf"));

export async function GET() {
  const chips = ["5 топ", "1,6–6 жас", "Күніне 4 рет ас", "Қазақ тілінде"];
  const colors = ["#fff4c9", "#e4f4fd", "#ffeadf", "#e5f6e4"];
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "70px 80px",
          background: "linear-gradient(135deg, #fff4c9 0%, #fffaf1 55%, #e4f4fd 100%)",
          fontFamily: "Unbounded",
          color: "#2f2a3d",
          position: "relative",
        }}
      >
        <div style={{ position: "absolute", right: 70, top: 60, width: 150, height: 150, borderRadius: 999, background: "#ffd65c", display: "flex" }} />
        <div style={{ position: "absolute", right: 210, bottom: 70, width: 70, height: 70, borderRadius: 999, background: "#f28bb0", display: "flex" }} />
        <div style={{ position: "absolute", right: 110, bottom: 160, width: 44, height: 44, borderRadius: 999, background: "#8fd09c", display: "flex" }} />
        <div style={{ fontSize: 26, color: "#1f6ea6", display: "flex" }}>Қараой ауылындағы бөбекжай-балабақша</div>
        <div style={{ fontSize: 120, marginTop: 10, display: "flex" }}>Балажан</div>
        <div style={{ fontSize: 30, marginTop: 6, color: "#625b72", display: "flex" }}>ЖШС «Доскидс»</div>
        <div style={{ display: "flex", gap: 16, marginTop: 44 }}>
          {chips.map((c, i) => (
            <div key={c} style={{ display: "flex", padding: "14px 26px", borderRadius: 999, background: colors[i], fontSize: 24, border: "2px solid #ffffff" }}>
              {c}
            </div>
          ))}
        </div>
      </div>
    ),
    { ...size, fonts: [{ name: "Unbounded", data: unbounded, style: "normal", weight: 600 }] },
  );
}
