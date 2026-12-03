import type { OrderShareResponse } from "../types/OrderShareResponse";
import type { CreateOrderShare } from "../types/CreateOrderShare";
import type { UpdateOrderShare } from "../types/UpdateOrderShare";
import { baseUrl, errorFromResponse } from "./http";

async function get<T>(path: string): Promise<T> {
  const response = await fetch(`${baseUrl}${path}`);

  if (!response.ok) {
    throw await errorFromResponse(response);
  }

  return response.json() as Promise<T>;
}

export async function getAll(): Promise<OrderShareResponse[]> {
  return get<OrderShareResponse[]>("/api/ordershares");
}

export async function getById(id: number): Promise<OrderShareResponse> {
  return get<OrderShareResponse>(`/api/ordershares/${id}`);
}

export async function create(share: CreateOrderShare): Promise<OrderShareResponse> {
  const response = await fetch(`${baseUrl}/api/ordershares`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(share)
  });

  if (!response.ok) {
    throw await errorFromResponse(response);
  }

  return response.json() as Promise<OrderShareResponse>;
}

export async function update(
  id: number,
  share: UpdateOrderShare
): Promise<OrderShareResponse> {
  const response = await fetch(`${baseUrl}/api/ordershares/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(share)
  });

  if (!response.ok) {
    throw await errorFromResponse(response);
  }

  return response.json() as Promise<OrderShareResponse>;
}

export async function remove(id: number): Promise<void> {
  const response = await fetch(`${baseUrl}/api/ordershares/${id}`, {
    method: "DELETE"
  });

  if (!response.ok) {
    throw await errorFromResponse(response);
  }
}
