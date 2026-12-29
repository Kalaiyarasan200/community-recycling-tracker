export type ActivityKind = "recycle" | "reduce" | "compost" | "reuse";

export type MaterialType =
  | "plastic"
  | "paper"
  | "glass"
  | "metal"
  | "organic"
  | "ewaste"
  | "other";

export interface Neighborhood {
  id: number;
  name: string;
}

export interface RegisterRequest {
  username: string;
  password: string;
  email?: string;
  neighborhood?: number;
}

export interface RegisterResponse {
  token: string;
  username: string;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  token: string;
}

export interface Product {
  id: number;
  barcode: string;
  name: string;
  brand: string;
  material: MaterialType;
  source: string;
}

export interface BadgeAward {
  code: string;
  name: string;
}

export interface CreateActivityRequest {
  kind: ActivityKind;
  material: MaterialType;
  weight_grams: number;
  product?: number | null;
}

export interface Activity {
  id: number;
  kind: ActivityKind;
  material: MaterialType;
  weight_grams: number;
  product: number | null;
  points_awarded: number;
  created_at: string;
  new_badges?: BadgeAward[];
}

export interface MaterialBreakdown {
  material: MaterialType;
  weight_grams: number;
  count?: number;
}

export interface MyStats {
  points: number;
  activities: number;
  weight_grams: number;
  by_material: MaterialBreakdown[];
  badges: string[];
}

export interface NeighborhoodStats {
  neighborhood: string | null;
  activities: number;
  weight_grams: number;
  points: number;
  residents: number;
  by_material: MaterialBreakdown[];
}

export interface LeaderboardEntry {
  neighborhood__name: string;
  points: number;
  weight_grams: number;
}

export interface DropOffLocation {
  id: number;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  accepts: MaterialType[];
  distance_km: number;
}
