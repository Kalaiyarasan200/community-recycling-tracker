import { apiFetch } from "./client";
import type {
  LeaderboardEntry,
  MyStats,
  NeighborhoodStats,
} from "../types";

export function fetchMyStats(): Promise<MyStats> {
  return apiFetch<MyStats>("/stats/me/");
}

export function fetchNeighborhoodStats(): Promise<NeighborhoodStats> {
  return apiFetch<NeighborhoodStats>("/stats/neighborhood/");
}

export function fetchLeaderboard(): Promise<LeaderboardEntry[]> {
  return apiFetch<LeaderboardEntry[]>("/stats/leaderboard/");
}
