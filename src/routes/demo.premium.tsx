import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { PremiumInvite, type InviteData } from "@/components/PremiumInvite";
import { readList, writeList } from "@/data/store";

const sample: InviteData = {
  couple: ["Saad", "Hira"],
  parents: [
    "Son of Mr. & Mrs. Nadeem Qureshi",
    "Daughter of Mr. & Mrs. Farooq Malik",
  ],
  date: "2027-01-23T16:00:00+05:00",
  venue: "Jannat Gardens",
  address: "Canal Road, Lahore",
  timeline: [
    {
      time: "3:30 PM",
      title: "Guest Arrival",
      subtitle: "Tea and welcome in the garden",
    },
    {
      time: "4:00 PM",
      title: "Nikah",
      subtitle: "Under the floral arch",
    },
    {
      time: "5:00 PM",
      title: "Couple Entrance",
      subtitle: "Walk down the aisle",
    },
    {
      time: "7:00 PM",
      title: "Walima Dinner",
      subtitle: "Dinner and celebrations",
    },
  ],
  dressCode: "Formal wear in soft sage, ivory, or pastel tones",
  phone: "0300 0000000",
  images: {
    envelope: "/images/sage-garden/envelope.jpg",
    hero: "/images/sage-garden/hero.jpg",
    venue: "/images/sage-garden/venue.jpg",
    closing: "/images/sage-garden/closing.jpg",
  },
};

export const Route = createFileRoute("/demo/premium")({
  head: () => ({
    meta: [{ title: "Sage Garden Premium Invite | Milaava" }],
    links: [
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400&family=Great+Vibes&display=swap",
      },
    ],
  }),
  component: PremiumDemoPage,
});

function PremiumDemoPage() {
  const navigate = useNavigate();

  function orderDirect() {
    const productId = "sage-garden-premium";
    const list = readList("mim-cart");
    if (!list.includes(productId)) writeList("mim-cart", [...list, productId]);
    const selectionKey = "mim-cart-selection";
    const previous = JSON.parse(localStorage.getItem(selectionKey) ?? "{}") as Record<
      string,
      {
        format: "Digital" | "Printed";
        packageName: string;
        language: string;
        customizations: string[];
      }
    >;
    previous[productId] = {
      format: "Digital",
      packageName: "Premium",
      language: "English",
      customizations: ["Names & details", "Colours", "Venue map"],
    };
    localStorage.setItem(selectionKey, JSON.stringify(previous));
    void navigate({ to: "/checkout" });
  }

  return (
    <>
      <PremiumInvite data={sample} />
      <button
        type="button"
        onClick={orderDirect}
        style={{
          position: "fixed",
          left: "1rem",
          bottom: "1rem",
          zIndex: 30,
          padding: "0.7rem 1.25rem",
          border: 0,
          borderRadius: "999px",
          background: "#223f2c",
          color: "#f6f4ec",
          fontSize: "0.82rem",
          fontWeight: 600,
          letterSpacing: "0.06em",
          cursor: "pointer",
          boxShadow: "0 8px 20px rgba(0, 0, 0, 0.28)",
        }}
      >
        Order This Card · PKR 6,999
      </button>
    </>
  );
}
