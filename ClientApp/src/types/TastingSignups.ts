import type { TastingMember, TastingReference } from "./tasting";

export type TastingSignup = {
  id: number;
  status: string;
  signedUpAt: string;
  queuePosition: number | null;
  tasting: TastingReference;
  member: TastingMember;
};
