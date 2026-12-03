import type { Order } from "../types/Order";
import type { GroupOrderResponse } from "../types/GroupOrderResponse";
import type { BeanResponse } from "../types/BeanResponse";
import type { MemberResponse } from "../types/MemberResponse";
import type { CreateGroupOrder } from "../types/CreateGroupOrder";
import type { UpdateGroupOrder } from "../types/UpdateGroupOrder";
import type { OrderShareResponse } from "../types/OrderShareResponse";
import * as orderSharesApi from "./OrderShares";
import * as membersApi from "./Members";

import { baseUrl, errorFromResponse } from "./http";

function toOrder(
  raw: GroupOrderResponse,
  beans: BeanResponse[],
  members: MemberResponse[],
  shares: OrderShareResponse[]
): Order {
  const bean = beans.find(item => item.id === raw.beanId);
  const member = members.find(item => item.id === raw.startedById);

  return {
    id: raw.id,
    bean: bean?.name ?? "Unknown bean",
    startedBy: member?.username ?? null,
    minimumGrams: raw.minimumGrams,
    totalGrams: raw.totalGrams,
    closingDate: raw.closingDate,
    status: raw.status,
    shares: shares
      .filter(share => share.orderId === raw.id)
      .map(share => ({
        ...share,
        username: members.find(member => member.id === share.memberId)?.username
          ?? `Member #${share.memberId}`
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
  const [orders, beans, members, shares] = await Promise.all([
    get<GroupOrderResponse[]>("/api/grouporders"),
    get<BeanResponse[]>("/api/beans"),
    membersApi.getAll(),
    orderSharesApi.getAll()
  ]);

  return orders.map(order => toOrder(order, beans, members, shares));
}

export async function getById(id: number): Promise<Order> {
  const [order, beans, members, shares] = await Promise.all([
    get<GroupOrderResponse>(`/api/grouporders/${id}`),
    get<BeanResponse[]>("/api/beans"),
    membersApi.getAll(),
    orderSharesApi.getAll()
  ]);

  return toOrder(order, beans, members, shares);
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

  const [beansResponse, membersResponse] = await Promise.all([
    get<BeanResponse[]>("/api/beans"),
    membersApi.getAll()
  ]);

  return toOrder(createdOrder, beansResponse, membersResponse, []);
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

  const [beans, members, shares] = await Promise.all([
    get<BeanResponse[]>("/api/beans"),
    membersApi.getAll(),
    orderSharesApi.getAll()
  ]);

  return toOrder(updatedOrder, beans, members, shares);
}

export async function remove(id: number): Promise<void> {
  const response = await fetch(`${baseUrl}/api/grouporders/${id}`, {
    method: "DELETE"
  });

  if (!response.ok) {
    throw await errorFromResponse(response);
  }
}
