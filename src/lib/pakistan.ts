export const LAUNCH_CITIES = [
  "Islamabad",
  "Rawalpindi",
  "Lahore",
  "Karachi",
] as const;

export type LaunchCity = (typeof LAUNCH_CITIES)[number];

export const TARGET_AUDIENCE_SEGMENTS = [
  {
    segment: "Wedding organizers",
    needs: "Invitations, functions, guest management",
  },
  {
    segment: "Couples",
    needs: "Engagement and Nikkah coordination",
  },
  {
    segment: "Parents",
    needs: "Birthdays, Aqiqah, family functions",
  },
  {
    segment: "Families",
    needs: "Reunions, dinners and celebrations",
  },
  {
    segment: "Friends",
    needs: "Parties, meetups and gatherings",
  },
  {
    segment: "Event planners",
    needs: "Managing multiple client events",
  },
  {
    segment: "Corporate organizers",
    needs: "Meetings and social events",
  },
] as const;

export const PAKISTAN_PAYMENT_METHODS = [
  { id: "jazzcash", name: "JazzCash", type: "mobile_wallet" },
  { id: "easypaisa", name: "Easypaisa", type: "mobile_wallet" },
  { id: "raast", name: "Raast", type: "instant_transfer" },
  { id: "bank_transfer", name: "Bank Transfer (IBFT)", type: "bank_transfer" },
  { id: "card", name: "Debit / Credit Card", type: "card" },
] as const;

export function normalizePakistaniPhone(input: string): string | null {
  const digits = input.replace(/\D/g, "");
  if (digits.startsWith("923") && digits.length === 12) {
    return `+${digits}`;
  }
  if (digits.startsWith("03") && digits.length === 11) {
    return `+92${digits.slice(1)}`;
  }
  return null;
}

export function isValidPakistaniPhone(input: string): boolean {
  return normalizePakistaniPhone(input) !== null;
}

export function formatPkr(amount: number): string {
  return `PKR ${amount.toLocaleString("en-PK")}`;
}

export function buildWhatsAppShareUrl(message: string, phone?: string): string {
  const normalized = phone ? normalizePakistaniPhone(phone)?.replace("+", "") : undefined;
  const base = normalized ? `https://wa.me/${normalized}` : "https://wa.me/";
  return `${base}?text=${encodeURIComponent(message)}`;
}

export function formatPakistaniDate(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat("en-PK", {
    timeZone: "Asia/Karachi",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(d);
}

export function formatPakistaniTime(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat("en-PK", {
    timeZone: "Asia/Karachi",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(d);
}

export function formatPakistaniAddress(parts: {
  venue?: string;
  street?: string;
  sectorOrPhase?: string;
  city: string;
}): string {
  return [parts.venue, parts.street, parts.sectorOrPhase, parts.city, "Pakistan"]
    .filter((part) => Boolean(part && part.trim()))
    .join(", ");
}
