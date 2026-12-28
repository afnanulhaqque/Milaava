import type { CSSProperties } from "react";
import type { Product } from "@/data/products";
import { getCardTemplateById } from "@/data/card-templates";
import { CardTemplateViewer } from "@/components/CardTemplateViewer";

type SampleCardProps = {
  product: Product;
  view?: "front" | "details" | "back";
  variant?: "gallery" | "detail";
};

const namesByCategory: Record<string, string> = {
  Mehndi: "Hiba & Adeel",
  Nikkah: "Maryam & Zayan",
  Wedding: "Ayesha & Hamza",
  Birthday: "Sofia",
  Engagement: "Maha & Rayyan",
};

export function SampleCard({ product, view = "front", variant = "gallery" }: SampleCardProps) {
  const realTemplate = getCardTemplateById(product.id);
  if (realTemplate) {
    return (
      <CardTemplateViewer
        template={realTemplate}
        mode={variant === "detail" ? "iframe" : "thumbnail"}
        className={`sample-card${variant === "detail" ? " sample-card-detail" : ""}`}
      />
    );
  }

  const isDetails = view === "details";
  const isBack = view === "back";
  const names = namesByCategory[product.category] ?? "A Day to Celebrate";

  return (
    <div
      className={`sample-card sample-${product.id}${variant === "detail" ? " sample-card-detail" : ""}`}
      style={
        {
          "--card-palette": product.palette,
          "--card-accent": product.accent,
        } as CSSProperties
      }
      aria-label={`${product.name} ${view} invitation preview`}
    >
      <span className="sample-border" />
      <span className="sample-motif motif-one" />
      <span className="sample-motif motif-two" />
      <div className="sample-card-copy">
        {isBack ? (
          <>
            <span className="sample-kicker">THANK YOU</span>
            <strong>{names}</strong>
            <i />
            <p>For celebrating with us</p>
          </>
        ) : (
          <>
            <span className="sample-kicker">
              {isDetails ? "THE CELEBRATION" : "YOU'RE INVITED"}
            </span>
            {isDetails ? (
              <>
                <strong className="sample-details-title">Sunday</strong>
                <p className="sample-details-date">22 October · 5:30 PM</p>
                <small>The Garden Courtyard</small>
              </>
            ) : (
              <>
                <strong>{names}</strong>
                <i />
                <p>{product.category}</p>
                <small>22 · 10 · 2027</small>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
