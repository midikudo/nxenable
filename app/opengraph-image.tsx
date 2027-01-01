import { ImageResponse } from "next/og";
import { BRAND_COLORS, WORDMARK_VIEWBOX, WORDMARK_LETTERS, X_BLUE, X_CYAN } from "@/lib/brand";

export const runtime = "edge";
export const alt = "EXNABLE | Enable What's Next.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "76px",
          color: "white",
          background: "linear-gradient(135deg, #06162a 0%, #07192f 58%, #0a2d54 100%)"
        }}
      >
        <svg width="365" height="49" viewBox={WORDMARK_VIEWBOX}>{WORDMARK_LETTERS.map(d=><path key={d} d={d} fill={BRAND_COLORS.white} fillRule="evenodd"/>)}<path d={X_CYAN} fill={BRAND_COLORS.cyan}/><path d={X_BLUE} fill={BRAND_COLORS.blue}/></svg>
        <div style={{ display: "flex", marginTop: 32, fontSize: 72, fontWeight: 800, lineHeight: 1.05 }}>Enable What&apos;s Next.</div>
        <div style={{ display: "flex", marginTop: 28, color: "#c2d4e8", fontSize: 30 }}>Custom software. Smarter systems. Real business impact.</div>
      </div>
    ),
    { ...size }
  );
}
