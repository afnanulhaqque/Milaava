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
  {
    id: "sage-garden-premium",
    name: "Sage Garden Premium",
    category: "Wedding",
    price: 6999,
    style: "Floral",
    color: "Green",
    language: "English",
    orientation: "Portrait",
    formats: ["Digital"],
    badge: "Premium",
    palette: "#5f6e4c",
    accent: "#e9dfae",
    description: "An animated web invitation with envelope opening, countdown and venue map.",
    demo: "/demo/premium",
  },
  {
    id: "royal-mehndi",
    name: "Royal Mehndi Garden",
    category: "Mehndi",
    price: 3499,
    style: "Floral",
    color: "Green",
    language: "English",
    orientation: "Portrait",
    formats: ["Digital"],
    badge: "Bestseller",
    palette: "#3e5547",
    accent: "#ddb66d",
    description: "A lush green and marigold design for a joyful mehndi celebration.",
  },
  {
    id: "noor-nikkah",
    name: "Noor Nikkah",
    category: "Nikkah",
    price: 2999,
    style: "Minimal",
    color: "Green",
    language: "English",
    orientation: "Portrait",
    formats: ["Digital"],
    badge: "Popular",
    palette: "#5d6d5a",
    accent: "#e8cda2",
    description: "Quiet elegance for your intimate nikah ceremony.",
  },
  {
    id: "gulnaar-wedding",
    name: "Gulnaar Wedding",
    category: "Wedding",
    price: 3999,
    style: "Floral",
    color: "Rose",
    language: "English",
    orientation: "Portrait",
    formats: ["Digital"],
    badge: "New",
    palette: "#7a3a43",
    accent: "#e0ae62",
    description: "Rich florals and warm gold for a grand wedding celebration.",
  },
  {
    id: "pink-birthday",
    name: "Blush Birthday",
    category: "Birthday",
    price: 2499,
    style: "Modern",
    color: "Rose",
    language: "English",
    orientation: "Portrait",
    formats: ["Digital"],
    palette: "#d8aaa3",
    accent: "#fff1eb",
    description: "A soft, playful invitation for a memorable birthday.",
  },
  {
    id: "emerald-engagement",
    name: "Emerald Promise",
    category: "Engagement",
    price: 3199,
    style: "Traditional",
    color: "Green",
    language: "English",
    orientation: "Portrait",
    formats: ["Digital"],
    badge: "Bestseller",
    palette: "#314d43",
    accent: "#d2b48c",
    description: "Classic emerald tones for the beginning of forever.",
  },
  {
    id: "starlight-reception",
    name: "Starlight Reception",
    category: "Wedding",
    price: 4299,
    style: "Modern",
    color: "Navy",
    language: "English",
    orientation: "Portrait",
    formats: ["Digital"],
    badge: "New",
    palette: "#252e3d",
    accent: "#d9b66f",
    description: "A sophisticated evening look with celestial details.",
  },
  {
    id: "mango-mehndi",
    name: "Mango & Marigold",
    category: "Mehndi",
    price: 2799,
    style: "Traditional",
    color: "Orange",
    language: "English",
    orientation: "Portrait",
    formats: ["Digital"],
    palette: "#ba743d",
    accent: "#f1c75b",
    description: "A vibrant Pakistani palette made for dancing and dhol.",
  },
  {
    id: "softwalima",
    name: "Soft Ivory Walima",
    category: "Wedding",
    price: 3799,
    style: "Minimal",
    color: "Ivory",
    language: "English",
    orientation: "Portrait",
    formats: ["Digital"],
    palette: "#b6a98f",
    accent: "#f5efe4",
    description: "An understated ivory invitation with delicate detailing.",
  },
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
