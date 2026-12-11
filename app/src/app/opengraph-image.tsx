import { ImageResponse } from "next/og";

export const alt = "DeployMe — Modern Static Deployment Platform";
export const size = {
  width: 1200,
  height: 630,
};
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
          justifyContent: "space-between",
          padding: "64px",
          backgroundColor: "#050507",
          color: "#fafafa",
          fontFamily: "sans-serif",
          backgroundImage:
            "radial-gradient(circle at 20% 15%, rgba(59, 130, 246, 0.22), transparent 45%), radial-gradient(circle at 85% 80%, rgba(16, 185, 129, 0.14), transparent 40%)",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "16px",
            fontSize: "28px",
            fontWeight: 700,
            letterSpacing: "-0.02em",
          }}
        >
          <div
            style={{
              width: "44px",
              height: "44px",
              borderRadius: "10px",
              border: "1px solid rgba(255,255,255,0.2)",
              backgroundColor: "#111116",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "24px",
            }}
          >
            D
          </div>
          <span>DeployMe</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px", maxWidth: "960px" }}>
          <div
            style={{
              fontSize: "58px",
              fontWeight: 700,
              lineHeight: 1.1,
              letterSpacing: "-0.03em",
            }}
          >
            Ship static websites in isolated Docker containers.
          </div>
          <div
            style={{
              fontSize: "26px",
              lineHeight: 1.4,
              color: "#a1a1aa",
            }}
          >
            GitHub webhook builds, direct folder uploads, live SSE build logs, and *.deployme.in subdomains.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid rgba(255,255,255,0.12)",
            paddingTop: "24px",
            fontSize: "20px",
            color: "#71717a",
          }}
        >
          <span>deployme.in</span>
          <span>Isolated Builds · Multi-Tenant Teams · Encrypted Variables</span>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
