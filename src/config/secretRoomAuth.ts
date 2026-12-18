/**
 * Dedicated Secret Room & Website Member Authorization & Configuration
 * Exclusively defines Tanvir & Subhana's authorized accounts.
 */

export type AuthorizedRole = "Tanvir" | "Subhana";

export interface AuthorizedMemberConfig {
  role: AuthorizedRole;
  username: "tanvir2009" | "subhana2009";
  displayName: string;
  defaultEmail: string;
  avatarEmoji: string;
  themeColor: string;
  secondaryColor: string;
  glowColor: string;
  cardGradient: string;
  borderClass: string;
  description: string;
}

export const AUTHORIZED_MEMBERS: Record<AuthorizedRole, AuthorizedMemberConfig> = {
  Tanvir: {
    role: "Tanvir",
    username: "tanvir2009",
    displayName: "Tanvir",
    defaultEmail: process.env.NEXT_PUBLIC_TANVIR_AUTH_EMAIL || "tanvir2009@birthday-sanctuary.love",
    avatarEmoji: "🤴",
    themeColor: "#39DDE0",
    secondaryColor: "#875BFF",
    glowColor: "rgba(57, 221, 224, 0.35)",
    cardGradient: "from-[#102d33] via-[#150e24] to-[#0d0718]",
    borderClass: "border-[#39DDE0]/50 hover:border-[#39DDE0] focus:border-[#39DDE0]",
    description: "Devoted Guardian & Creator of Our Sanctuary",
  },
  Subhana: {
    role: "Subhana",
    username: "subhana2009",
    displayName: "Subhana",
    defaultEmail: process.env.NEXT_PUBLIC_SUBHANA_AUTH_EMAIL || "subhana2009@birthday-sanctuary.love",
    avatarEmoji: "👸",
    themeColor: "#FF65A6",
    secondaryColor: "#E8C77D",
    glowColor: "rgba(255, 101, 166, 0.35)",
    cardGradient: "from-[#38142b] via-[#180b22] to-[#0d0718]",
    borderClass: "border-[#FF65A6]/50 hover:border-[#FF65A6] focus:border-[#FF65A6]",
    description: "Beloved Queen & Heart of Our Secret World",
  },
};

export const TANVIR_UID = process.env.NEXT_PUBLIC_TANVIR_UID || "tgrgg6pBMVFqiNX4e8Y0nlleVSfO";
export const SUBHANA_UID = process.env.NEXT_PUBLIC_SUBHANA_UID || "xbT4rIKCeBlQ6ux9VcyI7jouS2Mp";

export const INITIAL_DEFAULT_PASSWORDS: Record<AuthorizedRole, string> = {
  Tanvir: process.env.NEXT_PUBLIC_TANVIR_INITIAL_PASSWORD || "forever1912",
  Subhana: process.env.NEXT_PUBLIC_SUBHANA_INITIAL_PASSWORD || "subhana1912",
};

/**
 * Checks if a given role is one of the two strictly authorized roles
 */
export function isAuthorizedRole(role: unknown): role is AuthorizedRole {
  return role === "Tanvir" || role === "Subhana";
}
