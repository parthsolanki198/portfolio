import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { profile } from "@/lib/content";
import { siteUrl } from "@/lib/site";
import "./globals.css";

const sans = Geist({ variable: "--font-sans", subsets: ["latin"] });
const mono = Geist_Mono({ variable: "--font-mono", subsets: ["latin"] });
const title = `${profile.name} · ${profile.role}`;
const description =
  "Software engineer with 3+ years building cloud-native, event-driven backend services in Java 17, Spring Boot, Quarkus and NestJS on Google Cloud.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title,
  description,
  alternates: { canonical: "/" },
  authors: [{ name: profile.name, url: profile.linkedin }],
  keywords: ["Backend Engineer", "Java", "Spring Boot", "Quarkus", "NestJS", "GCP", "Microservices", "MCP", "AI agents"],
  openGraph: { title, description, url: "/", siteName: profile.name, type: "profile", locale: "en_IN" },
  twitter: { card: "summary_large_image", title, description },
};

export const viewport: Viewport = { themeColor: "#07080b", colorScheme: "dark" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
