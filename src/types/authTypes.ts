import type { UserRole } from "../middlewares/authMiddleware.ts";

export interface UserProfile {
  id: number;
  full_name: string;
  email: string;
  phone: string | null;
  avatar_url: string | null;
  birth_date: string;
  age: number;
  age_tier: "<17" | "17+";
  role: UserRole;
  created_at: string;
}
