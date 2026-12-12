export type InvitationEvent = {
  title: string;
  start: string;
  end: string;
  venue: string;
  address: string;
  description?: string;
};

export function createGoogleMapsUrl(venue: string, address: string) {
  const query = [venue.trim(), address.trim()].filter(Boolean).join(", ");
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

function escapeCalendarText(value: string) {
  return value
    .replaceAll("\\", "\\\\")
    .replaceAll(";", "\\;")
    .replaceAll(",", "\\,")
    .replaceAll("\n", "\\n");
}

function calendarDate(value: string) {
  const withSeconds = value.length === 16 ? `${value}:00` : value;
  return withSeconds.replaceAll(/[-:]/g, "");
}

export function createCalendarFile(event: InvitationEvent) {
  const details = [event.venue, event.address, event.description]
    .filter((part): part is string => Boolean(part?.trim()))
    .map(escapeCalendarText)
    .join("\\n");

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Riwaayat Studio//Digital Invitation//EN",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `UID:${crypto.randomUUID()}@riwaayat.studio`,
    `DTSTAMP:${calendarDate(new Date().toISOString().slice(0, 19))}Z`,
    `DTSTART:${calendarDate(event.start)}`,
    `DTEND:${calendarDate(event.end)}`,
    `SUMMARY:${escapeCalendarText(event.title)}`,
    `LOCATION:${escapeCalendarText([event.venue, event.address].filter(Boolean).join(", "))}`,
    ...(details ? [`DESCRIPTION:${details}`] : []),
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}
