import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#16181d" }}>
        <svg width={126} height={126} viewBox="0 0 64 64">
          <circle cx="32" cy="32" r="19" fill="none" stroke="#c8a15a" strokeWidth="7" />
          <circle cx="25.5" cy="32" r="3.6" fill="#c8a15a" />
          <circle cx="38.5" cy="32" r="3.6" fill="#c8a15a" />
        </svg>
      </div>
    ),
    size,
  );
}
