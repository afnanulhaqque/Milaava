import { createFileRoute } from "@tanstack/react-router";
import { PremiumInvite, type InviteData } from "@/components/PremiumInvite";

const sample: InviteData = {
  couple: ["Ahmed", "Zoya"],
  parents: ["Son of Mr. & Mrs. Tariq Ahmed", "Daughter of Mr. & Mrs. Imran Sheikh"],
  date: "2027-02-20T16:00:00+05:00",
  venue: "Your Garden Venue",
  address: "Canal Road, Lahore",
  timeline: [
    ["3:30 PM", "Guests arrive"],
    ["4:00 PM", "Nikah"],
    ["5:00 PM", "Couple entrance"],
    ["7:00 PM", "Dinner"],
  ],
  dressCode: "Formal wear in soft colours",
  phone: "0300 0000000",
};

export const Route = createFileRoute("/demo/premium")({
  head: () => ({
    meta: [{ title: "Sage Garden premium invite | Milaava" }],
    links: [
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Great+Vibes&display=swap",
      },
    ],
  }),
  component: () => <PremiumInvite data={sample} />,
});
