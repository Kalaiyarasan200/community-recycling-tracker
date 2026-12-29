import { getStoredItem } from "../utils/storage";

export const TOKEN_STORAGE_KEY = "crt_auth_token";
export const USER_INFO_STORAGE_KEY = "crt_user_info";

const RAW_API_URL =
  process.env.EXPO_PUBLIC_API_URL ?? "http://192.168.1.10:8000/api";

export const API_BASE_URL = RAW_API_URL.replace(/\/+$/, "");

export class ApiError extends Error {
  status: number;
  data: unknown;

  constructor(message: string, status: number, data?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
}

export interface ApiFetchOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
  skipAuth?: boolean;
}

function extractErrorMessage(data: unknown, status: number): string {
  if (!data) {
    return `Request failed with status ${status}`;
  }
  if (typeof data === "string") {
    return data;
  }
  if (typeof data === "object") {
    const obj = data as Record<string, unknown>;
    if (typeof obj.detail === "string") {
      return obj.detail;
    }
    if (Array.isArray(obj.non_field_errors) && obj.non_field_errors.length > 0) {
      return String(obj.non_field_errors[0]);
    }
    const messages: string[] = [];
    for (const [key, value] of Object.entries(obj)) {
      if (Array.isArray(value) && value.length > 0) {
        messages.push(`${key}: ${value.join(", ")}`);
      } else if (typeof value === "string") {
        messages.push(`${key}: ${value}`);
      }
    }
    if (messages.length > 0) {
      return messages.join(" | ");
    }
  }
  return `Request failed with status ${status}`;
}

export async function apiFetch<T>(
  path: string,
  options: ApiFetchOptions = {}
): Promise<T> {
  const { body, headers: customHeaders, skipAuth = false, ...rest } = options;

  const headers: Record<string, string> = {
    Accept: "application/json",
    ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
    ...(customHeaders as Record<string, string> | undefined),
  };

  if (!skipAuth) {
    const token = await getStoredItem(TOKEN_STORAGE_KEY);
    if (token) {
      headers.Authorization = `Token ${token}`;
    }
  }

  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url = `${API_BASE_URL}${normalizedPath}`;

  let response: Response;
  try {
    response = await fetch(url, {
      ...rest,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch (err) {
    const reason = err instanceof Error ? err.message : "Network error";
    throw new ApiError(
      `Unable to reach the server (${API_BASE_URL}). ${reason}`,
      0
    );
  }

  const text = await response.text();
  let parsed: unknown = null;
  if (text) {
    try {
      parsed = JSON.parse(text);
    } catch {
      parsed = text;
    }
  }

  if (!response.ok) {
    throw new ApiError(
      extractErrorMessage(parsed, response.status),
      response.status,
      parsed
    );
  }

  return parsed as T;
}
