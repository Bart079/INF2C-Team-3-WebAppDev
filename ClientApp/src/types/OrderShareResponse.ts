import type { MemberResponse } from "./MemberResponse";

export type OrderShareResponse = {
  id: number;
  orderId: number;
  memberId: number;
  member: MemberResponse;
  grams: number;
};
