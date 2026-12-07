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
          border: "6px solid #FF4D00",
          borderRadius: 40,
          color: "#F3F4F6",
        }}
      >
        <div style={{ fontSize: 68, fontWeight: 700, letterSpacing: -2 }}>
          SR
        </div>
        <div style={{ marginTop: 6, fontSize: 18, letterSpacing: 4, color: "#FF7A2F" }}>
          CMS
        </div>
      </div>
    ),
    { width: 192, height: 192 }
  );
}
