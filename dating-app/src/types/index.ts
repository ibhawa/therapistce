export type Gender = 'man' | 'woman' | 'nonbinary' | 'other';
export type Preference = 'men' | 'women' | 'everyone';

export interface Profile {
  id: string;
  fullName: string;
  birthdate: string; // ISO date
  gender: Gender;
  preference: Preference;
  bio: string;
  photos: string[]; // exactly 4 slots, empty string = unfilled
  lat: number | null;
  lng: number | null;
  geohash: string | null;
  isPremium: boolean;
  premiumUntil: string | null;
  createdAt: string;
}

export interface ProfileWithDistance extends Profile {
  distanceMiles: number | null;
}

export type SwipeDirection = 'like' | 'pass';

export interface Swipe {
  id: string;
  swiperId: string;
  swipeeId: string;
  direction: SwipeDirection;
  createdAt: string;
}

export interface Match {
  id: string;
  userA: string;
  userB: string;
  createdAt: string;
  otherUser?: Profile;
  lastMessage?: Message | null;
  unreadCount?: number;
}

export interface Message {
  id: string;
  matchId: string;
  senderId: string;
  content: string;
  createdAt: string;
  readAt: string | null;
}

export interface BlockRecord {
  id: string;
  blockerId: string;
  blockedId: string;
  reason: string | null;
  createdAt: string;
}

export type PlanType = 'monthly' | 'annual';
export type SubscriptionStatus = 'active' | 'canceled' | 'expired';

export interface Subscription {
  id: string;
  userId: string;
  plan: PlanType;
  status: SubscriptionStatus;
  startedAt: string;
  currentPeriodEnd: string;
  provider: 'simulated' | 'stripe' | 'revenuecat';
  providerRef: string | null;
}

export interface OnboardingData {
  email: string;
  password: string;
  fullName: string;
  birthdate: string;
  gender: Gender | null;
  preference: Preference | null;
  bio: string;
  photos: string[];
}
