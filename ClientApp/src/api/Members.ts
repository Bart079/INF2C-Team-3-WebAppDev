import type { MemberResponse } from "../types/MemberResponse";
import { baseUrl, errorFromResponse } from "./http";

export async function getAll(): Promise<MemberResponse[]> {
  const response = await fetch(`${baseUrl}/api/members`);

  if (!response.ok) {
    throw await errorFromResponse(response);
  }

  return response.json() as Promise<MemberResponse[]>;
}

// Mock-login IDs komen niet noodzakelijk overeen met database-IDs.
export async function getByUsername(username: string): Promise<MemberResponse> {
  const members = await getAll();
  const member = members.find(item => item.username === username);

  if (!member) {
    throw new Error("Your account was not found in the database.");
  }

  return member;
}
