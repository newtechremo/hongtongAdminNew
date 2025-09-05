import {
  SubscriptionDuration,
  SubscriptionType,
} from '../../handler/subscribe-plans/enums/subscribe-plan.enum';

export type TRemoSubscribePlanType = keyof typeof SubscriptionType;
export type TSubscriptionDuration = keyof typeof SubscriptionDuration;
