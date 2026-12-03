import type { Order } from "./Order";

export type OrdersContextValue = {
  orders: Order[];
  loading: boolean;
  error: string | null;
  addOrder: (order: Order) => void;
  saveShare: (orderId: number, username: string, grams: number) => Promise<void>;
  deleteShare: (orderId: number, username: string) => Promise<void>;
  updateOrder: (order: Order) => void;
  removeOrder: (id: number) => void;
};
