export const USER_ROLES = ["president", "ward_member", "resident"] as const;
export type UserRole = (typeof USER_ROLES)[number];

export interface AuthenticatedProfile {
  id: string;
  fullName: string;
  role: UserRole;
  wardId: string | null;
}
