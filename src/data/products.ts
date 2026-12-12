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
};

export const products: Product[] = [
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
];
