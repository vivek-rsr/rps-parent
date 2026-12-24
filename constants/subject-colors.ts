// constants/subject-colors.ts
// Soft colour pairs (background, strong colour for icons and text) so each
// subject is easy to recognise at a glance.

const PALETTE = [
  { bg: "#E3F4EE", fg: "#0F6B50" },
  { bg: "#FEF1D9", fg: "#9A6200" },
  { bg: "#E6EEF8", fg: "#2F5D9E" },
  { bg: "#F6E8F0", fg: "#A03A6B" },
  { bg: "#EDE9F8", fg: "#5B49B0" },
] as const;

// The same subject name always gets the same colours.
export function getSubjectColors(subject: string): { bg: string; fg: string } {
  let sum = 0;
  for (let i = 0; i < subject.length; i++) sum += subject.charCodeAt(i);
  return PALETTE[sum % PALETTE.length];
}