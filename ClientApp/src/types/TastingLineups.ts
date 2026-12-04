import type { TastingBean, TastingReference } from "./tasting";

export type TastingLineupReference = {
  id: number;
  position: number;
};

export type TastingLineup = {
  id: number;
  position: number;
  tasting: TastingReference;
  bean: TastingBean;
};
