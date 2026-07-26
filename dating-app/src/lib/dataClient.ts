import {
  Gender,
  Match,
  Message,
  PlanType,
  Preference,
  Profile,
  ProfileWithDistance,
  Subscription,
  SwipeDirection,
} from '../types';

export interface AuthUser {
  id: string;
  email: string;
}

export interface NearbyParams {
  lat: number;
  lng: number;
  radiusMiles: number;
  viewerId: string;
  preference: Preference;
  viewerGender: Gender;
}

export interface DataClient {
  signUp(email: string, password: string): Promise<AuthUser>;
  signIn(email: string, password: string): Promise<AuthUser>;
  signOut(): Promise<void>;
  getCurrentUser(): Promise<AuthUser | null>;
  onAuthChange(cb: (user: AuthUser | null) => void): () => void;

  getProfile(id: string): Promise<Profile | null>;
  saveProfile(profile: Profile): Promise<Profile>;
  updateLocation(id: string, lat: number, lng: number): Promise<void>;
  uploadPhoto(userId: string, slotIndex: number, file: File): Promise<string>;

  getNearbyProfiles(params: NearbyParams): Promise<ProfileWithDistance[]>;

  recordSwipe(swiperId: string, swipeeId: string, direction: SwipeDirection): Promise<string | null>;

  listMatches(userId: string): Promise<Match[]>;

  listMessages(matchId: string): Promise<Message[]>;
  sendMessage(matchId: string, senderId: string, content: string): Promise<Message>;
  subscribeMessages(matchId: string, cb: (message: Message) => void): () => void;

  blockAndUnmatch(blockerId: string, blockedId: string, reason?: string): Promise<void>;

  getActiveSubscription(userId: string): Promise<Subscription | null>;
  purchaseSubscription(userId: string, plan: PlanType): Promise<Subscription>;
}

export type { Match, Message, Profile, ProfileWithDistance, Subscription };
