export type LoyaltyTier = 'Member' | 'Silver' | 'Gold' | 'Platinum' | 'Titanium' | 'Ambassador';

export type BenefitStatus = 'available' | 'reserved' | 'redeemed' | 'expired';

export interface MemberProfile {
  id: string;
  fullName: string;
  email: string;
  tier: LoyaltyTier;
  lifetimeNights: number;
  annualNights: number;
  pointsBalance: number;
  nextTier: LoyaltyTier;
  nextTierNightsRequired: number;
  preferredMarkets: string[];
  enrolledAt: string;
}

export interface PropertySummary {
  code: string;
  name: string;
  brand: string;
  market: string;
  imageUrl: string;
}

export interface StaySummary {
  id: string;
  memberId: string;
  property: PropertySummary;
  checkIn: string;
  checkOut: string;
  nights: number;
  totalSpend: number;
  pointsEarned: number;
}

export interface BenefitSummary {
  code: string;
  name: string;
  status: BenefitStatus;
  expiresAt: string;
}

export interface PortfolioMetric {
  label: string;
  value: string;
  trend: string;
  sentiment: 'positive' | 'neutral' | 'negative';
}

export const tierThresholds: Record<LoyaltyTier, number> = {
  Member: 0,
  Silver: 10,
  Gold: 25,
  Platinum: 50,
  Titanium: 75,
  Ambassador: 100
};

export const demoProperties: PropertySummary[] = [
  {
    code: 'BLR-LUX',
    name: 'Aurum Bengaluru Palace',
    brand: 'Aurum Collection',
    market: 'Bengaluru',
    imageUrl: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80'
  },
  {
    code: 'DXB-MARINA',
    name: 'Harborline Dubai Marina',
    brand: 'Harborline',
    market: 'Dubai',
    imageUrl: 'https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80'
  },
  {
    code: 'NYC-CROWN',
    name: 'Crownpoint Manhattan',
    brand: 'Crownpoint',
    market: 'New York',
    imageUrl: 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?auto=format&fit=crop&w=1200&q=80'
  }
];

export const demoMembers: MemberProfile[] = [
  {
    id: 'mem_1001',
    fullName: 'Ananya Rao',
    email: 'ananya.rao@example.com',
    tier: 'Titanium',
    lifetimeNights: 618,
    annualNights: 72,
    pointsBalance: 486200,
    nextTier: 'Ambassador',
    nextTierNightsRequired: 28,
    preferredMarkets: ['Bengaluru', 'Dubai', 'Singapore'],
    enrolledAt: '2018-04-11T00:00:00.000Z'
  },
  {
    id: 'mem_1002',
    fullName: 'Maya Chen',
    email: 'maya.chen@example.com',
    tier: 'Platinum',
    lifetimeNights: 344,
    annualNights: 54,
    pointsBalance: 298500,
    nextTier: 'Titanium',
    nextTierNightsRequired: 21,
    preferredMarkets: ['Hong Kong', 'Dubai', 'London'],
    enrolledAt: '2020-09-18T00:00:00.000Z'
  },
  {
    id: 'mem_1003',
    fullName: 'Jordan Miles',
    email: 'jordan.miles@example.com',
    tier: 'Gold',
    lifetimeNights: 119,
    annualNights: 27,
    pointsBalance: 84200,
    nextTier: 'Platinum',
    nextTierNightsRequired: 23,
    preferredMarkets: ['New York', 'Chicago', 'Toronto'],
    enrolledAt: '2022-01-07T00:00:00.000Z'
  }
];
