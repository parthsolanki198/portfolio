// Set NEXT_PUBLIC_SITE_URL in your host (e.g. Vercel) once you have a domain; it drives canonical URLs, OG images and the sitemap.
export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
