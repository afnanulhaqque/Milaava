import { buildWhatsAppShareUrl, normalizePakistaniPhone } from "@/lib/pakistan";

// Animated Invitations
export const ANIMATION_PRESETS = [
  { id: "floral-fade", name: "Floral Fade", durationMs: 1200 },
  { id: "royal-scroll", name: "Royal Scroll", durationMs: 1600 },
  { id: "sparkle-reveal", name: "Sparkle Reveal", durationMs: 1400 },
] as const;

export type AnimationPresetId = (typeof ANIMATION_PRESETS)[number]["id"];

export function getAnimationPreset(id: AnimationPresetId) {
  return ANIMATION_PRESETS.find((p) => p.id === id) ?? ANIMATION_PRESETS[0];
}

// WhatsApp API Automation
export interface WhatsAppInvitePayload {
  to: string;
  templateName: "event_invitation" | "rsvp_reminder" | "event_update";
  eventTitle: string;
  eventUrl: string;
  fallbackShareUrl: string;
}

export function buildWhatsAppAutomationPayload(params: {
  phone: string;
  templateName: WhatsAppInvitePayload["templateName"];
  eventTitle: string;
  eventUrl: string;
}): WhatsAppInvitePayload | null {
  const normalized = normalizePakistaniPhone(params.phone);
  if (!normalized) return null;
  const message = `${params.eventTitle} — View details & RSVP: ${params.eventUrl}`;
  return {
    to: normalized,
    templateName: params.templateName,
    eventTitle: params.eventTitle,
    eventUrl: params.eventUrl,
    fallbackShareUrl: buildWhatsAppShareUrl(message, normalized),
  };
}
