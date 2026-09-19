export type AuthScreen = 'signin' | 'signup' | 'otp' | 'forgot' | 'dashboard';

export type BearMood = 
  | 'idle' 
  | 'tracking' 
  | 'covering' 
  | 'peeking' 
  | 'happy' 
  | 'confused' 
  | 'celebrating' 
  | 'winking';

export interface UserProfile {
  username: string;
  email: string;
  name?: string;
  avatarUrl?: string;
}
