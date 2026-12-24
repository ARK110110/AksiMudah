import type { UserRole } from "../middlewares/authMiddleware.ts";

export type AgeTier = "<18" | "18+";

export interface UserProfile {
  id: number;
  full_name: string;
  email: string;
  phone: string | null;
  avatar_url: string | null;
  birth_date: string;
  age: number;
  age_tier: AgeTier;
  role: UserRole;
  created_at: string;
}