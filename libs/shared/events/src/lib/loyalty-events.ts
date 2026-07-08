export const loyaltyTopics = {
  events: 'loyalty.events'
} as const;

export type LoyaltyEventType =
  | 'member.enrolled'
  | 'stay.posted'
  | 'tier.reviewed'
  | 'points.adjusted'
  | 'benefit.redeemed'
  | 'offer.activated';

export interface LoyaltyEvent<TPayload extends Record<string, unknown> = Record<string, unknown>> {
  id: string;
  type: LoyaltyEventType;
  aggregateId: string;
  occurredAt: string;
  source: string;
  payload: TPayload;
}

export const createLoyaltyEvent = <TPayload extends Record<string, unknown>>(
  event: Omit<LoyaltyEvent<TPayload>, 'id' | 'occurredAt'>
): LoyaltyEvent<TPayload> => ({
  ...event,
  id: `evt_${Date.now()}_${Math.random().toString(16).slice(2)}`,
  occurredAt: new Date().toISOString()
});
