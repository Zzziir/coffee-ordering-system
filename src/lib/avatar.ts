/**
 * The circle that stands for a person: their photo, or their initials on a
 * colour they picked. Shared by staff and customers. The keys match the
 * avatar_color check in 0017_profile_avatars.sql.
 */

export const AVATAR_COLORS = {
  coffee: { label: "Coffee", from: "#a07c55", to: "#6e5136" },
  sage: { label: "Sage", from: "#86a181", to: "#4f6b4b" },
  clay: { label: "Clay", from: "#cc8a5e", to: "#9a5a33" },
  plum: { label: "Plum", from: "#a07996", to: "#6b4762" },
  sky: { label: "Sky", from: "#84a2ba", to: "#4c6b85" },
  ink: { label: "Ink", from: "#55514c", to: "#23211f" },
} as const;

export type AvatarColor = keyof typeof AVATAR_COLORS;

export const DEFAULT_AVATAR_COLOR: AvatarColor = "coffee";

export function isAvatarColor(value: unknown): value is AvatarColor {
  return typeof value === "string" && value in AVATAR_COLORS;
}

/** "AC" from "Ana Cruz": up to two initials. */
export const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]!.toUpperCase())
    .join("");

/** Photos go here, under the owner's id, so one person's files never mix with another's. */
export const AVATAR_BUCKET = "avatars";
export const MAX_AVATAR_BYTES = 2 * 1024 * 1024;
