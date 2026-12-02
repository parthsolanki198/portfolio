import { ImageResponse } from "next/og";
import { profile } from "@/lib/content";

export const alt = `${profile.name}, ${profile.role}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// The preview card LinkedIn, Slack and WhatsApp show when someone shares the link.
export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          background: "#07080b",
          color: "#eaeaea",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 26, color: "#94949d" }}>
          <div style={{ width: 14, height: 14, borderRadius: 7, background: "#4ade80" }} />
          Open to backend roles
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 120, fontWeight: 700, color: "#8b9cff", letterSpacing: -4, lineHeight: 1 }}>
            {profile.name}
          </div>
          <div style={{ marginTop: 24, fontSize: 44, fontWeight: 600 }}>{profile.role}</div>
        </div>
        <div style={{ display: "flex", gap: 18, fontSize: 26, color: "#94949d" }}>
          {["Java 17", "Quarkus", "Spring Boot", "NestJS", "GCP", "MCP"].map((t) => (
            <div key={t} style={{ padding: "8px 18px", border: "2px solid #2a2a33", borderRadius: 999 }}>
              {t}
            </div>
          ))}
        </div>
      </div>
    ),
    size,
  );
}
