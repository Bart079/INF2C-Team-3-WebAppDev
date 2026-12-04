import type { Order } from "../types/Order";
import type { GroupOrderResponse } from "../types/GroupOrderResponse";
import type { CreateGroupOrder } from "../types/CreateGroupOrder";
import type { UpdateGroupOrder } from "../types/UpdateGroupOrder";

import { baseUrl, errorFromResponse } from "./http";

function toOrder(raw: GroupOrderResponse): Order {
  return {
    id: raw.id,
    bean: raw.bean.name,
    startedBy: raw.startedBy.username,
    minimumGrams: raw.minimumGrams,
    totalGrams: raw.totalGrams,
    closingDate: raw.closingDate,
    status: raw.status,
    shares: raw.orderShares.map(share => ({
      ...share,
      username: share.member.username
    }))
  };
}

async function get<T>(path: string): Promise<T> {
  const response = await fetch(`${baseUrl}${path}`);

  if (!response.ok) {
    throw await errorFromResponse(response);
  }

  return response.json() as Promise<T>;
}

export async function getAll(): Promise<Order[]> {
  const orders = await get<GroupOrderResponse[]>("/api/grouporders");
  return orders.map(toOrder);
}

export async function getById(id: number): Promise<Order> {
  const order = await get<GroupOrderResponse>(`/api/grouporders/${id}`);
  return toOrder(order);
}

export async function create(order: CreateGroupOrder): Promise<Order> 
{
  const response = await fetch(`${baseUrl}/api/grouporders`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(order)
  });

  if (!response.ok) {
    throw await errorFromResponse(response);
  }

  const createdOrder = await response.json() as GroupOrderResponse;

  return toOrder(createdOrder);
}

export async function update(id: number, order: UpdateGroupOrder): Promise<Order> 
{
  const response = await fetch(`${baseUrl}/api/grouporders/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(order)
  });

  if (!response.ok) {
    throw await errorFromResponse(response);
  }

  const updatedOrder = await response.json() as GroupOrderResponse;

  return toOrder(updatedOrder);
}

export async function remove(id: number): Promise<void> {
  const response = await fetch(`${baseUrl}/api/grouporders/${id}`, {
    method: "DELETE"
  });

  if (!response.ok) {
    throw await errorFromResponse(response);
  }
}
