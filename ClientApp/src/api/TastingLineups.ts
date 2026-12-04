import type { TastingLineup } from "../types/TastingLineups";
import type { TastingBean, TastingReference } from "../types/tasting";
import { baseUrl, errorFromResponse } from "./http";

export type TastingLineupResponse = {
  id: number;
  position: number;
  tasting: TastingReference;
  bean: TastingBean;
};

async function get<T>(path: string): Promise<T> {
  const response = await fetch(`${baseUrl}${path}`);
  if (!response.ok) {
    throw await errorFromResponse(response);
  }
  return response.json();
}

function toTastingLineup(raw: TastingLineupResponse): TastingLineup {
  return {
    id: raw.id,
    position: raw.position,
    tasting: raw.tasting,
    bean: raw.bean,
  };
}

export async function getAll(): Promise<TastingLineup[]> {
  const lineups = await get<TastingLineupResponse[]>("/api/tastinglineups");
  return lineups.map(toTastingLineup);
}

export async function getById(id: number): Promise<TastingLineup> {
  const lineup = await get<TastingLineupResponse>(
    `/api/tastinglineups/${id}`,
  );
  return toTastingLineup(lineup);
}

export type TastingLineupData = {
  tastingId: number;
  beanId: number;
  position: number;
};

export async function create(data: TastingLineupData): Promise<TastingLineup> {
  const response = await fetch(`${baseUrl}/api/tastinglineups`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    throw await errorFromResponse(response);
  }
  const raw: TastingLineupResponse = await response.json();
  return toTastingLineup(raw);
}

export async function remove(id: number): Promise<void> {
  const response = await fetch(`${baseUrl}/api/tastinglineups/${id}`, {
    method: "DELETE",
  });
  if (!response.ok) {
    throw await errorFromResponse(response);
  }
}

export async function update(
  id: number,
  data: TastingLineupData,
): Promise<TastingLineup> {
  const response = await fetch(`${baseUrl}/api/tastinglineups/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    throw await errorFromResponse(response);
  }
  const raw: TastingLineupResponse = await response.json();
  return toTastingLineup(raw);
}