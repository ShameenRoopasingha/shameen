import { ImageResponse } from "next/og";

export const size = {
  width: 180,
  height: 180,
};

export const contentType = "image/png";

export default function AppleIcon() {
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
          border: "4px solid #FF4D00",
          borderRadius: 36,
          color: "#F3F4F6",
        }}
      >
        <div
          style={{
            fontSize: 64,
            fontWeight: 700,
            letterSpacing: -2,
          }}
        >
          SR
        </div>
        <div
          style={{
            marginTop: 6,
            fontSize: 16,
            letterSpacing: 3,
            color: "#FF7A2F",
          }}
        >
          HELIOS
        </div>
      </div>
    ),
    { ...size }
  );
}
