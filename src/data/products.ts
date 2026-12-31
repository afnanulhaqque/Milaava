import { cardTemplates } from "@/data/card-templates";

export type ProductFormat = "Digital" | "Printed";

export type Product = {
  id: string;
  name: string;
  category: string;
  price: number;
  style: string;
  color: string;
  language: string;
  orientation: string;
  formats: ProductFormat[];
  badge?: string;
  palette: string;
  accent: string;
  description: string;
  demo?: string;
};

export const products: Product[] = [
  ...cardTemplates.map((tpl, index) => {
    const categoryPrices: Record<string, number> = {
      Wedding: 3999,
      Anniversary: 3299,
      Birthday: 2499,
      Baby: 2699,
      Family: 2799,
      Graduation: 2599,
      "House Events": 2899,
      Religious: 2999,
      Parties: 2699,
      Other: 2499,
    };
    const paletteMap: Record<string, { palette: string; accent: string }> = {
      Wedding: { palette: "#3a0813", accent: "#dfc074" },
      Anniversary: { palette: "#4c3b4d", accent: "#e3c58d" },
      Birthday: { palette: "#5c6f7c", accent: "#f1d39b" },
      Baby: { palette: "#7a93a6", accent: "#f5e6cc" },
      Family: { palette: "#3e5547", accent: "#e8cda2" },
      Graduation: { palette: "#1e2a38", accent: "#d9b66f" },
      "House Events": { palette: "#5c4a38", accent: "#e8d5b7" },
      Religious: { palette: "#234236", accent: "#dfbd69" },
      Parties: { palette: "#4a2545", accent: "#f2c97d" },
      Other: { palette: "#6c2329", accent: "#e8cda2" },
    };
    const colors = paletteMap[tpl.category] ?? { palette: "#3e5547", accent: "#ddb66d" };
    return {
      id: tpl.id,
      name: tpl.title,
      category: tpl.category,
      price: categoryPrices[tpl.category] ?? 2999,
      style: tpl.category === "Wedding" || tpl.category === "Religious" ? "Traditional" : "Modern",
      color: "Gold",
      language: "English",
      orientation: "Portrait",
      formats: ["Digital"] as ProductFormat[],
      badge: index < 6 ? "New" : undefined,
      palette: colors.palette,
      accent: colors.accent,
      description: `Read-only ${tpl.category.toLowerCase()} invitation template. Select this design for your event and our team will personalize it for you.`,
    };
  }),
];
