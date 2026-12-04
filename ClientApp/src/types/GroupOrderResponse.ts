import type { BeanResponse } from "./BeanResponse";
import type { MemberResponse } from "./MemberResponse";
import type { OrderShareResponse } from "./OrderShareResponse";

export type GroupOrderResponse = {
  id: number;
  beanId: number;
  startedById: number;
  bean: BeanResponse;
  startedBy: MemberResponse;
  orderShares: OrderShareResponse[];
  minimumGrams: number;
  totalGrams: number;
  closingDate: string;
  status: string;
};
