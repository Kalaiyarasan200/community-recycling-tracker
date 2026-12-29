import { apiFetch } from "./client";
import type { DropOffLocation, MaterialType } from "../types";

export function fetchLocations(
  lat: number,
  lng: number,
  material?: MaterialType | "all"
): Promise<DropOffLocation[]> {
  const params = new URLSearchParams({
    lat: String(lat),
    lng: String(lng),
  });
  if (material && material !== "all") {
    params.set("material", material);
  }
  return apiFetch<DropOffLocation[]>(`/locations/?${params.toString()}`, {
    skipAuth: true,
  });
}
