import type { TastingSignup } from "../types/TastingSignups";
import type { TastingMember, TastingReference } from "../types/tasting";
import { baseUrl, errorFromResponse } from "./http";

type TastingSignupResponse = {
  id: number;
  status: string;
  signedUpAt: string;
  queuePosition: number | null;
  tasting: TastingReference;
  member: TastingMember;
};

async function get<T>(path: string): Promise<T> {
  const response = await fetch(`${baseUrl}${path}`);
  if (!response.ok) {
    throw await errorFromResponse(response);
  }
  return response.json();
}

function toTastingSignup(raw: TastingSignupResponse): TastingSignup {
  return {
    id: raw.id,
    status: raw.status,
    signedUpAt: raw.signedUpAt,
    queuePosition: raw.queuePosition,
    tasting: raw.tasting,
    member: raw.member,
  };
}

export async function getAll(): Promise<TastingSignup[]> {
  const signups = await get<TastingSignupResponse[]>("/api/tastingsignups");
  return signups.map(toTastingSignup);
}

export async function getById(id: number): Promise<TastingSignup> {
  const signup = await get<TastingSignupResponse>(
    `/api/tastingsignups/${id}`,
  );
  return toTastingSignup(signup);
}

export type CreateTastingSignupData = {
  tastingId: number;
  memberId: number;
};

export type TastingSignupData = {
  tastingId: number;
  memberId: number;
  status: string;
  signedUpAt: string;
};

export async function create(
  data: CreateTastingSignupData,
): Promise<TastingSignup> {
  const response = await fetch(`${baseUrl}/api/tastingsignups`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    throw await errorFromResponse(response);
  }
  const raw: TastingSignupResponse = await response.json();
  return toTastingSignup(raw);
}

export async function remove(id: number): Promise<void> {
  const response = await fetch(`${baseUrl}/api/tastingsignups/${id}`, {
    method: "DELETE",
  });
  if (!response.ok) {
    throw await errorFromResponse(response);
  }
}

export async function update(
  id: number,
  data: TastingSignupData,
): Promise<TastingSignup> {
  const response = await fetch(`${baseUrl}/api/tastingsignups/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    throw await errorFromResponse(response);
  }
  const raw: TastingSignupResponse = await response.json();
  return toTastingSignup(raw);
}