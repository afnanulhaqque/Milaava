import { useEffect, useRef, useState } from "react";
import {
  makeCardHtmlReadOnly,
  readAdminCardEdits,
  type CardTemplate,
} from "@/data/card-templates";

const CARD_WIDTH = 600;
const CARD_HEIGHT = 860;

type CardTemplateViewerProps = {
  template: CardTemplate;
  className?: string;
  mode?: "thumbnail" | "iframe";
};

/**
 * Read-only viewer for customers.
 * Renders the 600x860 HTML invitation scaled proportionally to fit any container
 * without cropping, with all editing disabled.
 */
export function CardTemplateViewer({
  template,
  className = "",
  mode = "thumbnail",
}: CardTemplateViewerProps) {
  const [readOnlyHtml, setReadOnlyHtml] = useState<string | null>(null);
  const [imgLoaded, setImgLoaded] = useState(false);
  const [scale, setScale] = useState(1);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setImgLoaded(false);
  }, [template.previewImage]);

  useEffect(() => {
    if (mode !== "iframe") return;
    let active = true;

    const savedEdits = readAdminCardEdits();
    if (savedEdits[template.id]) {
      setReadOnlyHtml(makeCardHtmlReadOnly(savedEdits[template.id]));
      return;
    }

    fetch(template.htmlPath)
      .then((res) => (res.ok ? res.text() : ""))
      .then((html) => {
        if (!active || !html) return;
        setReadOnlyHtml(makeCardHtmlReadOnly(html));
      })
      .catch(() => {
        // Fallback to preview image if fetch fails
      });

    return () => {
      active = false;
    };
  }, [template.id, template.htmlPath, mode]);

  useEffect(() => {
    if (mode !== "iframe") return;
    const el = containerRef.current;
    if (!el) return;

    const updateScale = () => {
      const { width, height } = el.getBoundingClientRect();
      if (width > 0 && height > 0) {
        setScale(Math.min(width / CARD_WIDTH, height / CARD_HEIGHT));
      } else if (width > 0) {
        setScale(width / CARD_WIDTH);
      }
    };

    updateScale();
    const observer = new ResizeObserver(updateScale);
    observer.observe(el);
    return () => observer.disconnect();
  }, [mode]);

  if (mode === "thumbnail" && template.previewImage) {
    return (
      <div
        className={`relative overflow-hidden rounded-lg bg-muted select-none ${className}`}
        aria-label={`${template.title} invitation template preview`}
        aria-busy={!imgLoaded}
      >
        {!imgLoaded && (
          <div
            aria-hidden="true"
            className="skeleton-shimmer absolute inset-0 rounded-lg bg-muted"
          />
        )}
        <img
          src={template.previewImage}
          alt={template.title}
          className={`h-full w-full object-contain pointer-events-none select-none transition-opacity duration-300 ${imgLoaded ? "opacity-100" : "opacity-0"}`}
          draggable={false}
          loading="lazy"
          onLoad={() => setImgLoaded(true)}
          onError={() => setImgLoaded(true)}
        />
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={`relative overflow-hidden rounded-lg bg-muted select-none ${className}`}
      style={{ aspectRatio: `${CARD_WIDTH} / ${CARD_HEIGHT}` }}
      aria-label={`${template.title} read-only invitation preview`}
      aria-busy={!readOnlyHtml && !imgLoaded}
    >
      {!readOnlyHtml && !imgLoaded && (
        <div
          aria-hidden="true"
          className="skeleton-shimmer absolute inset-0 rounded-lg bg-muted"
        />
      )}
      {readOnlyHtml ? (
        <div
          style={{
            width: `${CARD_WIDTH}px`,
            height: `${CARD_HEIGHT}px`,
            transform: `scale(${scale})`,
            transformOrigin: "top left",
            position: "absolute",
            top: 0,
            left: 0,
          }}
        >
          <iframe
            title={template.title}
            srcDoc={readOnlyHtml}
            sandbox="allow-same-origin"
            tabIndex={-1}
            width={CARD_WIDTH}
            height={CARD_HEIGHT}
            className="pointer-events-none block border-0"
            style={{ width: `${CARD_WIDTH}px`, height: `${CARD_HEIGHT}px` }}
          />
        </div>
      ) : template.previewImage ? (
        <img
          src={template.previewImage}
          alt={template.title}
          className={`h-full w-full object-contain pointer-events-none select-none transition-opacity duration-300 ${imgLoaded ? "opacity-100" : "opacity-0"}`}
          draggable={false}
          onLoad={() => setImgLoaded(true)}
          onError={() => setImgLoaded(true)}
        />
      ) : null}
      {/* Transparent overlay to guarantee customers cannot interact/edit */}
      <div className="absolute inset-0 z-10" aria-hidden="true" />
    </div>
  );
}
