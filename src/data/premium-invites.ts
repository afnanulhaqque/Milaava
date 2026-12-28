import type { InviteData } from "@/components/PremiumInvite";

export type PremiumTheme = {
  id: string;
  productId: string;
  name: string;
  category: string;
  price: number;
  tagline: string;
  badge: string;
  palette: {
    pageBg: string;
    sectionAlt: string;
    countdownBg: string;
    mistBg: string;
    primaryText: string;
    accentGold: string;
    buttonBg: string;
    envelopeBg: string;
  };
  defaultData: InviteData;
};

export const defaultPremiumThemes: PremiumTheme[] = [
  {
    id: "sage-garden",
    productId: "sage-garden-premium",
    name: "Sage Garden Premium",
    category: "Wedding",
    price: 5999,
    tagline: "Botanical olive envelope, watercolor floral arch & scratch-to-reveal heart.",
    badge: "Bestseller",
    palette: {
      pageBg: "#f8f8f2",
      sectionAlt: "#ffffff",
      countdownBg: "#7f9780",
      mistBg: "#dde6ef",
      primaryText: "#233829",
      accentGold: "#9e8238",
      buttonBg: "#223f2c",
      envelopeBg: "#616b45",
    },
    defaultData: {
      couple: ["Saad", "Hira"],
      parents: ["Son of Mr. & Mrs. Nadeem Qureshi", "Daughter of Mr. & Mrs. Farooq Malik"],
      date: "2027-01-23T16:00:00+05:00",
      venue: "Jannat Gardens",
      address: "Canal Road, Lahore",
      timeline: [
        { time: "3:30 PM", title: "Guest Arrival", subtitle: "Tea and welcome in the garden" },
        { time: "4:00 PM", title: "Nikah", subtitle: "Under the floral arch" },
        { time: "5:00 PM", title: "Couple Entrance", subtitle: "Walk down the aisle" },
        { time: "7:00 PM", title: "Walima Dinner", subtitle: "Dinner and celebrations" },
      ],
      dressCode: "Formal wear in soft sage, ivory, or pastel tones",
      phone: "0300 0000000",
      images: {
        envelope: "/images/sage-garden/envelope.jpg",
        hero: "/images/sage-garden/hero.jpg",
        venue: "/images/sage-garden/venue.jpg",
        closing: "/images/sage-garden/closing.jpg",
      },
    },
  },
  {
    id: "royal-nikah-ivory",
    productId: "royal-nikah-ivory",
    name: "Royal Nikah Ivory",
    category: "Nikkah",
    price: 5999,
    tagline: "Pearl ivory elegance with antique gold calligraphy and sacred Nikah framing.",
    badge: "New",
    palette: {
      pageBg: "#fcfaf5",
      sectionAlt: "#ffffff",
      countdownBg: "#8a7a5c",
      mistBg: "#efe9dd",
      primaryText: "#3a3123",
      accentGold: "#b08d42",
      buttonBg: "#4a3f2d",
      envelopeBg: "#c9bba3",
    },
    defaultData: {
      couple: ["Zain", "Amina"],
      parents: ["Son of Mr. & Mrs. Tariq Mehmood", "Daughter of Mr. & Mrs. Kamran Siddiqui"],
      date: "2027-02-14T15:00:00+05:00",
      venue: "Pearl Continental Ballroom",
      address: "Mall Road, Lahore",
      timeline: [
        { time: "2:30 PM", title: "Guest Arrival", subtitle: "Warm welcome & rose sherbet" },
        { time: "3:15 PM", title: "Nikah Ceremony", subtitle: "Recitation & prayers" },
        { time: "4:30 PM", title: "Rukhsati & Photos", subtitle: "Portraits with family" },
        { time: "6:00 PM", title: "Dinner Reception", subtitle: "Royal Mughlai feast" },
      ],
      dressCode: "Ivory, champagne, gold, or soft beige traditional attire",
      phone: "0301 0000000",
      images: {
        envelope: "/images/premium/nikah-envelope.jpg",
        hero: "/images/royal-nikah-ivory/hero.jpg",
        venue: "/images/royal-nikah-ivory/venue.jpg",
        closing: "/images/royal-nikah-ivory/closing.jpg",
      },
    },
  },
  {
    id: "mehndi-marigold",
    productId: "mehndi-marigold-premium",
    name: "Mehndi Marigold",
    category: "Mehndi",
    price: 4999,
    tagline: "Vibrant emerald green & marigold gold designed for joyful dholki nights.",
    badge: "Popular",
    palette: {
      pageBg: "#fbf8ed",
      sectionAlt: "#fffdf6",
      countdownBg: "#2e5c45",
      mistBg: "#e9eed8",
      primaryText: "#1f3d2e",
      accentGold: "#c98b1e",
      buttonBg: "#1e4b35",
      envelopeBg: "#2c5b43",
    },
    defaultData: {
      couple: ["Hamza", "Mehak"],
      parents: ["Son of Mr. & Mrs. Khalid Raza", "Daughter of Mr. & Mrs. Salman Baig"],
      date: "2027-03-06T19:00:00+05:00",
      venue: "Royal Palm Lawns",
      address: "Canal Bank Road, Lahore",
      timeline: [
        { time: "7:00 PM", title: "Dhol Welcome", subtitle: "Marigold entry & chai bar" },
        { time: "8:00 PM", title: "Mehndi Rasam", subtitle: "Traditional songs & blessings" },
        { time: "9:30 PM", title: "Dance Performances", subtitle: "Friends & family showcase" },
        { time: "10:30 PM", title: "BBQ Dinner", subtitle: "Live tandoor & desserts" },
      ],
      dressCode: "Bright festive yellows, emeralds, oranges, or mirror-work",
      phone: "0321 0000000",
      images: {
        envelope: "/images/sage-garden/envelope.jpg",
        hero: "/images/mehndi-marigold/hero.jpg",
        venue: "/images/sage-garden/venue.jpg",
        closing: "/images/sage-garden/closing.jpg",
      },
    },
  },
  {
    id: "crimson-baraat",
    productId: "crimson-baraat-premium",
    name: "Crimson Baraat",
    category: "Wedding",
    price: 6499,
    tagline: "Deep maroon velvet feel with rose gold flourishes for grand Baraat evenings.",
    badge: "Luxury",
    palette: {
      pageBg: "#faf4f2",
      sectionAlt: "#fffbfa",
      countdownBg: "#6e2230",
      mistBg: "#f2e4e4",
      primaryText: "#3d161e",
      accentGold: "#b58c44",
      buttonBg: "#5d1a26",
      envelopeBg: "#581925",
    },
    defaultData: {
      couple: ["Bilal", "Ayesha"],
      parents: ["Son of Mr. & Mrs. Arif Hussain", "Daughter of Mr. & Mrs. Waqar Ahmad"],
      date: "2027-04-10T18:30:00+05:00",
      venue: "Shalimar Marquee",
      address: "Gulberg III, Lahore",
      timeline: [
        { time: "6:30 PM", title: "Baraat Arrival", subtitle: "Royal welcome with rose petals" },
        { time: "7:30 PM", title: "Stage Portraits", subtitle: "Family photography" },
        { time: "9:00 PM", title: "Grand Dinner", subtitle: "Traditional Pakistani banquet" },
        { time: "10:30 PM", title: "Rukhsati", subtitle: "Duas & farewell" },
      ],
      dressCode: "Deep maroon, gold, emerald, or black formal wear",
      phone: "0333 0000000",
      images: {
        envelope: "/images/premium/crimson-baraat-bg.jpg",
        hero: "/images/crimson-baraat/hero.jpg",
        venue: "/images/sage-garden/venue.jpg",
        closing: "/images/sage-garden/closing.jpg",
      },
    },
  },
  {
    id: "midnight-velvet",
    productId: "midnight-velvet-premium",
    name: "Midnight Velvet Gold",
    category: "Walima",
    price: 6999,
    tagline: "Starlit navy velvet with brushed champagne gold for formal evening Walimas.",
    badge: "Exclusive",
    palette: {
      pageBg: "#f4f5f8",
      sectionAlt: "#ffffff",
      countdownBg: "#1b2845",
      mistBg: "#e3e8f0",
      primaryText: "#162038",
      accentGold: "#c5a255",
      buttonBg: "#16233d",
      envelopeBg: "#182542",
    },
    defaultData: {
      couple: ["Usman", "Sara"],
      parents: ["Son of Mr. & Mrs. Rashid Anwar", "Daughter of Mr. & Mrs. Sohail Javed"],
      date: "2027-05-08T19:30:00+05:00",
      venue: "Serena Grand Ballroom",
      address: "Khayaban-e-Suhrawardy, Islamabad",
      timeline: [
        { time: "7:30 PM", title: "Guest Arrival", subtitle: "Evening mocktails & live violin" },
        { time: "8:30 PM", title: "Couple Entrance", subtitle: "Candlelit grand walkway" },
        { time: "9:15 PM", title: "Walima Dinner", subtitle: "Continental & Mughlai buffet" },
        { time: "11:00 PM", title: "Farewell", subtitle: "Thank you & best wishes" },
      ],
      dressCode: "Midnight blue, champagne gold, silver, or black tie",
      phone: "0345 0000000",
      images: {
        envelope: "/images/showcase-midnight-sapphire.jpg",
        hero: "/images/midnight-velvet/hero.jpg",
        venue: "/images/sage-garden/venue.jpg",
        closing: "/images/sage-garden/closing.jpg",
      },
    },
  },
  {
    id: "royal-baraat-mandala",
    productId: "royal-baraat-mandala",
    name: "Royal Baraat Mandala",
    category: "Baraat",
    price: 7499,
    tagline: "Full-screen velvet maroon geometric star pattern with gold mandala reveal.",
    badge: "Full Screen",
    palette: {
      pageBg: "#c9ae89",
      sectionAlt: "#f6efe2",
      countdownBg: "#5d1828",
      mistBg: "#efe5d5",
      primaryText: "#472c18",
      accentGold: "#d4af57",
      buttonBg: "#5d1828",
      envelopeBg: "#4a101d",
    },
    defaultData: {
      couple: ["Rehan", "Anaya"],
      parents: ["Son of Mr. & Mrs. Siddiqui", "Daughter of Mr. & Mrs. Farooq"],
      date: "2026-11-28T19:00:00+05:00",
      venue: "Royal Heritage Marquee",
      address: "Main Boulevard, Lahore",
      timeline: [
        { time: "7:00 PM", title: "Baraat Arrival", subtitle: "Grand royal procession" },
        { time: "8:00 PM", title: "Nikah & Prayers", subtitle: "Under the golden chandelier" },
        { time: "9:30 PM", title: "Royal Dinner", subtitle: "Traditional banquet feast" },
        { time: "11:00 PM", title: "Rukhsati", subtitle: "Blessings & farewell" },
      ],
      dressCode: "Deep maroon, antique gold, ivory, or emerald formal wear",
      phone: "0300 0000000",
      images: {
        envelope: "/images/showcase-royal-maroon.jpg",
        hero: "/images/royal-baraat-mandala/hero.jpg",
        venue: "/images/sage-garden/venue.jpg",
        closing: "/images/sage-garden/closing.jpg",
      },
    },
  },
  {
    id: "swan-lake-arch",
    productId: "swan-lake-arch",
    name: "Swan Lake Ivory Arch",
    category: "Wedding",
    price: 7999,
    tagline:
      "Embossed cream floral envelope with burgundy wax seal opening to a serene swan lake arch.",
    badge: "Full Screen",
    palette: {
      pageBg: "#fbf7f2",
      sectionAlt: "#ffffff",
      countdownBg: "#6d2934",
      mistBg: "#f2ebe4",
      primaryText: "#5a3d35",
      accentGold: "#b99268",
      buttonBg: "#6d2934",
      envelopeBg: "#e8dfd6",
    },
    defaultData: {
      couple: ["Ayaan", "Rida"],
      parents: ["Son of Mr. & Mrs. Kamran Ali", "Daughter of Mr. & Mrs. Fahad Qureshi"],
      date: "2026-12-27T17:00:00+05:00",
      venue: "The Lakeview Conservatory",
      address: "Islamabad Club Road, Islamabad",
      timeline: [
        { time: "5:00 PM", title: "Guest Arrival", subtitle: "Garden welcome & refreshments" },
        { time: "5:45 PM", title: "Wedding Ceremony", subtitle: "By the lakeside arch" },
        { time: "7:30 PM", title: "Candlelit Dinner", subtitle: "Fine dining & celebrations" },
      ],
      dressCode: "Soft blush, cream, champagne, or sage pastel attire",
      phone: "0312 0000000",
      images: {
        envelope: "/images/showcase-blush-minimalist.jpg",
        hero: "/images/swan-lake-arch/hero.jpg",
        venue: "/images/sage-garden/venue.jpg",
        closing: "/images/sage-garden/closing.jpg",
      },
    },
  },
  {
    id: "coastal-ribbon-bow",
    productId: "coastal-ribbon-bow",
    name: "Coastal Ribbon Bow",
    category: "Destination",
    price: 6999,
    tagline:
      "Illustrated Mediterranean coast & white satin ribbon bow opening to an airy editorial invite.",
    badge: "Full Screen",
    palette: {
      pageBg: "#f2f1f7",
      sectionAlt: "#ffffff",
      countdownBg: "#254996",
      mistBg: "#e7e5f0",
      primaryText: "#232a48",
      accentGold: "#c47d64",
      buttonBg: "#254996",
      envelopeBg: "#2b52a4",
    },
    defaultData: {
      couple: ["Omar", "Zara"],
      parents: ["Son of Mr. & Mrs. Nabeel Hasan", "Daughter of Mr. & Mrs. Tahir Aziz"],
      date: "2027-06-05T17:30:00+05:00",
      venue: "Marina Terrace",
      address: "Clifton Block 4, Karachi",
      timeline: [
        { time: "5:30 PM", title: "Guest Arrival", subtitle: "Welcome drinks on the terrace" },
        { time: "6:00 PM", title: "Nikah", subtitle: "The ceremony by the sea" },
        { time: "8:00 PM", title: "Dinner", subtitle: "Dinner and celebrations" },
      ],
      dressCode: "Colours of the coast — ivory, navy, linen, or soft olive",
      phone: "0322 0000000",
      images: {
        envelope: "/images/showcase-midnight-sapphire.jpg",
        hero: "/images/coastal-ribbon-bow/hero.jpg",
        venue: "/images/sage-garden/venue.jpg",
        closing: "/images/sage-garden/closing.jpg",
      },
    },
  },
  {
    id: "doctors-royal-emerald",
    productId: "doctors-royal-emerald-premium",
    name: "Two Hearts, One Pulse",
    category: "Wedding",
    price: 8000,
    tagline:
      "Bespoke Doctors' Wedding suite in deep royal teal & champagne gold with full Mehndi, Barat & Waleema itinerary.",
    badge: "Doctors' Edition",
    palette: {
      pageBg: "#f4f7f6",
      sectionAlt: "#ffffff",
      countdownBg: "#0f4c4c",
      mistBg: "#e1ecea",
      primaryText: "#113232",
      accentGold: "#c8a252",
      buttonBg: "#0f4c4c",
      envelopeBg: "#0b3939",
    },
    defaultData: {
      couple: ["Dr. Arham", "Dr. Zoya"],
      parents: [
        "Dr. Arham Raza (MBBS, FCPS) — Son of Dr. & Mrs. Nadeem Raza",
        "Dr. Zoya Malik (MBBS, MD) — Daughter of Mr. & Mrs. Salman Malik",
      ],
      date: "2027-02-12T19:00:00+05:00",
      dateLabel: "February 12, 13 & 14, 2027",
      events: [
        {
          title: "Mehndi Night",
          date: "2027-02-12T19:00:00+05:00",
          venue: "Royal Palm Lawns",
          address: "Canal Road, Lahore",
          description: "Dhol, floral decor & festive dinner. Dress Code: Mustard & Emerald.",
        },
        {
          title: "Baraat & Nikah",
          date: "2027-02-13T18:30:00+05:00",
          venue: "Pearl Continental Ballroom",
          address: "Mall Road, Lahore",
          description: "Grand procession, Nikah & banquet. Dress Code: Maroon & Gold.",
        },
        {
          title: "Waleema Reception",
          date: "2027-02-14T19:30:00+05:00",
          venue: "Serena Grand Marquee",
          address: "Gulberg, Lahore",
          description:
            "Evening reception & candlelight dinner. Dress Code: Teal, Ivory & Champagne.",
        },
      ],
      venue: "Pearl Continental Ballroom",
      address: "Mall Road, Lahore",
      timeline: [
        {
          time: "12 Feb · 7:00 PM",
          title: "Mehndi Night",
          subtitle: "Royal Palm Lawns, Canal Road — Dhol, floral decor & festive dinner",
        },
        {
          time: "13 Feb · 6:30 PM",
          title: "Baraat & Nikah",
          subtitle: "Pearl Continental Ballroom, Mall Road — Grand procession, Nikah & banquet",
        },
        {
          time: "14 Feb · 7:30 PM",
          title: "Waleema Reception",
          subtitle: "Serena Grand Marquee, Gulberg — Evening reception & candlelight dinner",
        },
      ],
      dressCode:
        "Mehndi: Mustard & Emerald\nBarat: Maroon & Gold\nWaleema: Teal, Ivory & Champagne",
      phone: "0300 0000000",
      images: {
        envelope: "/images/doctors-edition/envelope.jpg",
        hero: "/images/doctors-edition/hero.jpg",
        venue: "/images/doctors-edition/venue.jpg",
        closing: "/images/doctors-edition/closing.jpg",
      },
    },
  },
];

export type PublishedInvite = {
  slug: string;
  themeId: string;
  createdAt: string;
  data: InviteData;
};

const OVERRIDES_KEY = "milaava-premium-overrides";
const PUBLISHED_KEY = "milaava-published-invites";

export function getPremiumThemes(): PremiumTheme[] {
  if (typeof window === "undefined") return defaultPremiumThemes;
  try {
    const raw = localStorage.getItem(OVERRIDES_KEY);
    if (!raw) return defaultPremiumThemes;
    const overrides = JSON.parse(raw) as Record<string, Partial<PremiumTheme>>;
    return defaultPremiumThemes.map((theme) => {
      const ov = overrides[theme.id];
      if (!ov) return theme;
      return {
        ...theme,
        ...ov,
        defaultData: { ...theme.defaultData, ...(ov.defaultData ?? {}) },
        palette: { ...theme.palette, ...(ov.palette ?? {}) },
      };
    });
  } catch {
    return defaultPremiumThemes;
  }
}

export function savePremiumThemeOverride(themeId: string, update: Partial<PremiumTheme>) {
  if (typeof window === "undefined") return;
  const raw = localStorage.getItem(OVERRIDES_KEY);
  const overrides = raw ? (JSON.parse(raw) as Record<string, Partial<PremiumTheme>>) : {};
  overrides[themeId] = { ...(overrides[themeId] ?? {}), ...update };
  localStorage.setItem(OVERRIDES_KEY, JSON.stringify(overrides));
}

export function createInviteSlug(couple: [string, string]): string {
  const clean = (s: string) =>
    s
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  const code = Math.random().toString(36).slice(2, 6);
  return `${clean(couple[0]) || "bride"}-and-${clean(couple[1]) || "groom"}-${code}`;
}

export function getPublishedInvites(): PublishedInvite[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(PUBLISHED_KEY) ?? "[]") as PublishedInvite[];
  } catch {
    return [];
  }
}

export function savePublishedInvite(invite: PublishedInvite) {
  if (typeof window === "undefined") return;
  const list = getPublishedInvites().filter((item) => item.slug !== invite.slug);
  localStorage.setItem(PUBLISHED_KEY, JSON.stringify([invite, ...list]));
}

export function getInviteBySlug(slug: string): { theme: PremiumTheme; data: InviteData } | null {
  const themes = getPremiumThemes();
  const match = getPublishedInvites().find((item) => item.slug === slug);
  if (match) {
    const theme = themes.find((t) => t.id === match.themeId) ?? themes[0];
    return { theme, data: match.data };
  }
  const byTheme = themes.find((t) => t.id === slug);
  if (byTheme) return { theme: byTheme, data: byTheme.defaultData };
  return null;
}
