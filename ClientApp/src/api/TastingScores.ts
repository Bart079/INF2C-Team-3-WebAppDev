import type { TastingScore } from "../types/TastingScores";
import type { TastingLineupReference } from "../types/TastingLineups";
import type { TastingMember } from "../types/tasting";
import { baseUrl, errorFromResponse } from "./http";

type TastingScoreResponse = {
  id: number;
  points: number;
  remark: string | null;
  lineup: TastingLineupReference;
  member: TastingMember;
};

async function get<T>(path: string): Promise<T> {
  const response = await fetch(`${baseUrl}${path}`);
  if (!response.ok) {
    throw await errorFromResponse(response);
  }
  return response.json();
}

function toTastingScore(raw: TastingScoreResponse): TastingScore {
  return {
    id: raw.id,
    points: raw.points,
    remark: raw.remark,
    lineup: raw.lineup,
    member: raw.member,
  };
}

export async function getAll(): Promise<TastingScore[]> {
  const scores = await get<TastingScoreResponse[]>("/api/tastingscores");
  return scores.map(toTastingScore);
}

export async function getById(id: number): Promise<TastingScore> {
  const score = await get<TastingScoreResponse>(
    `/api/tastingscores/${id}`,
  );
  return toTastingScore(score);
}

export type TastingScoreData = {
  lineupId: number;
  memberId: number;
  points: number;
  remark: string | null;
};

export async function create(data: TastingScoreData): Promise<TastingScore> {
  const response = await fetch(`${baseUrl}/api/tastingscores`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    throw await errorFromResponse(response);
  }
  const raw: TastingScoreResponse = await response.json();
  return toTastingScore(raw);
}

export async function remove(id: number): Promise<void> {
  const response = await fetch(`${baseUrl}/api/tastingscores/${id}`, {
    method: "DELETE",
  });
  if (!response.ok) {
    throw await errorFromResponse(response);
  }
}

export async function update(
  id: number,
  data: TastingScoreData,
): Promise<TastingScore> {
  const response = await fetch(`${baseUrl}/api/tastingscores/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    throw await errorFromResponse(response);
  }
  const raw: TastingScoreResponse = await response.json();
  return toTastingScore(raw);
}