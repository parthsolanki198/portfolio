import Link from "next/link";
import { Pixel } from "@/components/PixelScene";

export default function NotFound() {
  return (
    <main className="page not-found">
      <Pixel name="envelope" size={6} />
      <h1>404 · Return to sender</h1>
      <p>This page was never delivered. The address might be wrong, or it moved.</p>
      <Link href="/" className="back">← Back home</Link>
    </main>
  );
}
