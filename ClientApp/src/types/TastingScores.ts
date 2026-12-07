import type { TastingLineupReference } from "./TastingLineups";
import type { TastingMember } from "./tasting";

export type TastingScore = {
  id: number;
  points: number;
  remark: string | null;
  lineup: TastingLineupReference;
  member: TastingMember;
};
