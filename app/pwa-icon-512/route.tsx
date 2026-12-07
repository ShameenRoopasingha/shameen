import { ImageResponse } from "next/og";

export async function GET() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "#060608",
          border: "12px solid #FF4D00",
          borderRadius: 96,
          color: "#F3F4F6",
        }}
      >
        <div style={{ fontSize: 176, fontWeight: 700, letterSpacing: -4 }}>
          SR
        </div>
        <div style={{ marginTop: 14, fontSize: 42, letterSpacing: 10, color: "#FF7A2F" }}>
          HELIOS-01
        </div>
      </div>
    ),
    { width: 512, height: 512 }
  );
}
