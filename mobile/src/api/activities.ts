import { apiFetch } from "./client";
import type { Activity, CreateActivityRequest, Product } from "../types";

export function lookupProduct(barcode: string): Promise<Product> {
  const encoded = encodeURIComponent(barcode.trim());
  return apiFetch<Product>(`/products/lookup/?barcode=${encoded}`);
}

export function createActivity(
  payload: CreateActivityRequest
): Promise<Activity> {
  return apiFetch<Activity>("/activities/", {
    method: "POST",
    body: payload,
  });
}

export function fetchActivities(): Promise<Activity[]> {
  return apiFetch<Activity[]>("/activities/");
}
