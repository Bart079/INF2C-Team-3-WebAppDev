import type { TastingBean, TastingWithLineups } from "./tasting";
import type { TastingSignup } from "./TastingSignups";

export type SignupFeedback = {
  message: string;
};

export type UpcomingTastingsProps = {
  tastings: TastingWithLineups[];
  beans: TastingBean[];
  signups: TastingSignup[];
  onSignup: (tastingId: number) => Promise<boolean>;
  signingUpTastingId: number | null;
  signupFeedback: Record<number, SignupFeedback>;
  onConfirmKey: (tastingId: number) => Promise<boolean>;
  confirmingKeyTastingId: number | null;
  keyFeedback: Record<number, string>;
  onCancelTasting: (tastingId: number) => Promise<boolean>;
  cancellingTastingId: number | null;
};

