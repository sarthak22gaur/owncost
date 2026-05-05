import { ImageResponse } from "next/og";

export const alt = "OwnCost — Personalized car cost-to-own comparison";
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
          justifyContent: "space-between",
          padding: "80px",
          background:
            "linear-gradient(135deg, #f7f7f8 0%, #ccfbf1 60%, #f7f7f8 100%)",
          color: "#111418",
          fontFamily: "system-ui, -apple-system, sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div
            style={{
              width: 72,
              height: 72,
              borderRadius: 16,
              background: "#0f766e",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "white",
              fontSize: 40,
              fontWeight: 700,
            }}
          >
            $
          </div>
          <div style={{ fontSize: 36, fontWeight: 600 }}>OwnCost</div>
        </div>

        <div
          style={{ display: "flex", flexDirection: "column", gap: 24 }}
        >
          <div style={{ fontSize: 72, fontWeight: 700, lineHeight: 1.05 }}>
            The real cost of owning a car.
          </div>
          <div
            style={{
              fontSize: 32,
              color: "#374151",
              maxWidth: 900,
              lineHeight: 1.3,
            }}
          >
            Paste any cost-to-own report. Override the assumptions with your
            mileage, financing, and gas price. Compare side-by-side.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            gap: 40,
            fontSize: 22,
            color: "#0f766e",
            fontWeight: 600,
          }}
        >
          <span>5-year TCO</span>
          <span>·</span>
          <span>Real monthly cost</span>
          <span>·</span>
          <span>Decision breakdown</span>
        </div>
      </div>
    ),
    size,
  );
}
