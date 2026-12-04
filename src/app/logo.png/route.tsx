import { ImageResponse } from "next/og";

export const dynamic = "force-static";

/** 512×512 raster logo for search engines (schema.org Organization.logo). */
function Mark({ size }: { size: number }) {
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#16181d", borderRadius: size * 0.22 }}>
      <svg width={size * 0.7} height={size * 0.7} viewBox="0 0 64 64">
        <circle cx="32" cy="32" r="19" fill="none" stroke="#c8a15a" strokeWidth="7" />
        <circle cx="25.5" cy="32" r="3.6" fill="#c8a15a" />
        <circle cx="38.5" cy="32" r="3.6" fill="#c8a15a" />
      </svg>
    </div>
  );
}

export function GET() {
  return new ImageResponse(<Mark size={512} />, { width: 512, height: 512 });
}
