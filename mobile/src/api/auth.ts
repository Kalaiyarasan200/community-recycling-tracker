import { apiFetch } from "./client";
import type {
  LoginRequest,
  LoginResponse,
  Neighborhood,
  RegisterRequest,
  RegisterResponse,
} from "../types";

export function fetchNeighborhoods(): Promise<Neighborhood[]> {
  return apiFetch<Neighborhood[]>("/neighborhoods/", { skipAuth: true });
}

export function loginUser(payload: LoginRequest): Promise<LoginResponse> {
  return apiFetch<LoginResponse>("/auth/login/", {
    method: "POST",
    body: payload,
    skipAuth: true,
  });
}

export function registerUser(
  payload: RegisterRequest
): Promise<RegisterResponse> {
  return apiFetch<RegisterResponse>("/auth/register/", {
    method: "POST",
    body: payload,
    skipAuth: true,
  });
}
