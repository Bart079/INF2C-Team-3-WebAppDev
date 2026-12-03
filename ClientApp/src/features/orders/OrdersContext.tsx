import { createContext, useContext } from "react";
import type { ReactNode } from "react";
import type { Order } from "../../types/Order";
import type { OrdersContextValue } from "../../types/OrdersContextValue";
import { useFetch } from "../../hooks/useFetch";
import * as groupOrdersApi from "../../api/GroupOrders";
import * as orderSharesApi from "../../api/OrderShares";
import * as membersApi from "../../api/Members";

const OrdersContext = createContext<OrdersContextValue | null>(null);

export function OrdersProvider({ children }: { children: ReactNode }) {
  const {
    data,
    loading,
    error,
    setData: setOrders
  } = useFetch(groupOrdersApi.getAll, []);

  const orders = data ?? [];

  function addOrder(order: Order) {
    setOrders(current => [...(current ?? []), order]);
  }

  function updateOrder(updatedOrder: Order) {
    setOrders(current =>
      current?.map(order =>
        order.id === updatedOrder.id
          ? { ...order, ...updatedOrder }
          : order
      ) ?? []
    );
  }

  function removeOrder(id: number) {
    setOrders(current =>
      current?.filter(order => order.id !== id) ?? []
    );
  }

  async function saveShare(orderId: number, username: string, grams: number) {
    if (!Number.isInteger(grams) || grams <= 0 || grams > 2147483647) {
      throw new Error("Enter a positive whole number of grams within the allowed range.");
    }

    const member = await membersApi.getByUsername(username);

    // Haal de actuele bestelling op voordat we bepalen of POST of PUT nodig is.
    const order = await groupOrdersApi.getById(orderId);
    updateOrder(order);

    if (order.status !== "Open") {
      throw new Error("Only open group orders can be joined or updated.");
    }

    const existingShare = order.shares.find(share => share.memberId === member.id);

    if (existingShare) {
      await orderSharesApi.update(existingShare.id, { grams });
    } else {
      await orderSharesApi.create({ orderId, memberId: member.id, grams });
    }

    // De backend berekent totalGrams; de frontend neemt de nieuwe gegevens over.
    try {
      const updatedOrder = await groupOrdersApi.getById(orderId);
      updateOrder(updatedOrder);
    } catch {
      throw new Error("Share saved, but the order could not be refreshed. Reload the page to see the latest data.");
    }
  }

  async function deleteShare(orderId: number, username: string) {
    const member = await membersApi.getByUsername(username);
    const order = await groupOrdersApi.getById(orderId);
    updateOrder(order);

    if (order.status !== "Open") {
      throw new Error("Only shares of open group orders can be deleted.");
    }

    const existingShare = order.shares.find(share => share.memberId === member.id);
    if (!existingShare) {
      throw new Error("You do not have a share in this group order.");
    }

    await orderSharesApi.remove(existingShare.id);

    try {
      const updatedOrder = await groupOrdersApi.getById(orderId);
      updateOrder(updatedOrder);
    } catch {
      throw new Error("Share deleted, but the order could not be refreshed. Reload the page to see the latest data.");
    }
  }

  return (
    <OrdersContext.Provider
      value={{
        orders,
        loading,
        error,
        addOrder,
        updateOrder,
        removeOrder,
        saveShare,
        deleteShare
      }}
    >
      {children}
    </OrdersContext.Provider>
  );
}

export function useOrders() {
  const context = useContext(OrdersContext);

  if (!context) {
    throw new Error("useOrders must be used inside OrdersProvider");
  }

  return context;
}
