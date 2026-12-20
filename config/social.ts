/**
 * Social profiles. Replace the SAMPLE handles with the venue's real accounts.
 * These links are used by the navbar, footer, social gallery and share UI.
 */
export const social = {
  instagram: { handle: "@signal.club", url: "https://www.instagram.com/" }, // SAMPLE
  tiktok: { handle: "@signal.club", url: "https://www.tiktok.com/" }, // SAMPLE
  facebook: { handle: "SIGNAL Club", url: "https://www.facebook.com/" }, // SAMPLE
  soundcloud: { handle: "signal-sessions", url: "https://soundcloud.com/" }, // SAMPLE
} as const;

export type SocialKey = keyof typeof social;
