import { ImageResponse } from "next/og";

export const size = {
  width: 64,
  height: 64,
};

export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#060608",
          border: "2px solid #FF4D00",
          borderRadius: 14,
          color: "#F3F4F6",
          fontSize: 26,
          fontWeight: 700,
          letterSpacing: -1,
        }}
      >
        SR
      </div>
    ),
    { ...size }
  );
}
