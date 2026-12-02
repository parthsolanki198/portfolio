"use client";

import { useEffect, useRef, useState } from "react";

type Status = "loading" | "ready" | "error";

// Renders the PDF with PDF.js onto canvases, so it displays the same on every device.
// (An <iframe> shows nothing on Android and only the first page on iPhone.)
export default function ResumeViewer({ src, downloadName }: { src: string; downloadName: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<Status>("loading");
  const [pages, setPages] = useState(0);

  useEffect(() => {
    let cancelled = false;
    let lastWidth = 0;
    let timer: ReturnType<typeof setTimeout>;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- PDF.js is loaded lazily, so its types aren't imported up front
    let doc: any = null;

    async function draw() {
      const el = box.current;
      if (!el || !doc) return;
      const width = el.clientWidth;
      if (!width || width === lastWidth) return;
      lastWidth = width;
      const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      const canvases: HTMLCanvasElement[] = [];
      for (let n = 1; n <= doc.numPages; n++) {
        const page = await doc.getPage(n);
        const base = page.getViewport({ scale: 1 });
        const viewport = page.getViewport({ scale: (width / base.width) * dpr });
        const canvas = document.createElement("canvas");
        canvas.width = Math.floor(viewport.width);
        canvas.height = Math.floor(viewport.height);
        canvas.className = "resume-page";
        canvas.setAttribute("aria-hidden", "true");
        await page.render({ canvas, viewport }).promise;
        canvases.push(canvas);
      }
      if (cancelled) return;
      el.replaceChildren(...canvases);
    }

    (async () => {
      try {
        const pdfjs = await import("pdfjs-dist");
        pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
        doc = await pdfjs.getDocument({ url: src }).promise;
        if (cancelled) return;
        setPages(doc.numPages);
        await draw();
        if (!cancelled) setStatus("ready");
      } catch (err) {
        console.error("resume render failed", err);
        if (!cancelled) setStatus("error");
      }
    })();

    // Redraw at the new width after resizing, so text stays sharp.
    const ro = new ResizeObserver(() => {
      clearTimeout(timer);
      timer = setTimeout(() => draw().catch(() => {}), 200);
    });
    if (box.current) ro.observe(box.current);

    return () => {
      cancelled = true;
      clearTimeout(timer);
      ro.disconnect();
      doc?.destroy?.();
    };
  }, [src]);

  return (
    <div className="resume-frame" aria-busy={status === "loading"}>
      {status === "loading" && <div className="resume-skeleton" aria-label="Loading résumé" />}
      {status === "error" && (
        <div className="resume-error">
          <p>The résumé couldn&apos;t be displayed here.</p>
          <a className="btn btn-primary" href={src} download={downloadName}>Download PDF</a>
        </div>
      )}
      <div
        ref={box}
        className="resume-pages"
        role="img"
        aria-label={`Résumé of Parth Solanki${pages > 1 ? `, ${pages} pages` : ""}. Use the download button for an accessible PDF.`}
      />
    </div>
  );
}
