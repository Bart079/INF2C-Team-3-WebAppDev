import type { TastingSignup } from "./TastingSignups";
import type { BeanResponse } from "./BeanResponse";

export type TastingMember = {
  id: number;
  username: string;
  isCommittee: boolean;
};

export type TastingBean = BeanResponse;

export type TastingReference = {
  id: number;
  date: string;
  time: string;
  capacity: number;
  cancelled: boolean;
  keyStatus: "available" | "unavailable" | "awaiting";
};

export type Tasting = {
  id: number;
  date: string;
  time: string;
  capacity: number;
  cancelled: boolean;
  keyStatus: "available" | "unavailable" | "awaiting";
  host: TastingMember;
};

export type TastingWithLineups = Tasting & {
  lineup: {
    id: number;
    beanId: number;
    position: number;
  }[];
};

export type TastingLineupEditItem = {
  id: number | null;
  beanId: number | "";
};

export type TastingLineupSaveItem = {
  id: number | null;
  beanId: number;
};

export type HostedTastingCardProps = {
  tasting: TastingWithLineups;
  beans: TastingBean[];
  signups: TastingSignup[];
  onSaveLineup: (
    tastingId: number,
    lineup: TastingLineupSaveItem[],
  ) => Promise<void>;
  onCancelTasting: (tastingId: number) => Promise<boolean>;
  cancellingTastingId: number | null;
};