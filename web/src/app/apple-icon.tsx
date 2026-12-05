import { ImageResponse } from "next/og";

// Home-screen icon (iOS): the logo's "E" mark on white.
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  const bar = (width: number) => ({ width, height: 34, borderRadius: 17, background: "#f51f3d" });
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", background: "#ffffff", display: "flex", flexDirection: "column", justifyContent: "center", gap: 13, paddingLeft: 30 }}>
        <div style={bar(120)} />
        <div style={bar(80)} />
        <div style={bar(120)} />
      </div>
    ),
    size,
  );
}
