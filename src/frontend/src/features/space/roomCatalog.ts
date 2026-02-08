export interface RoomInfo {
  id: number;
  name: string;
  category: 'general' | 'dating' | 'interest' | 'secret';
  description: string;
  requiresAgeVerification?: boolean;
}

export const PUBLIC_ROOMS: RoomInfo[] = [
  { id: 1, name: 'Global Lounge', category: 'general', description: 'Casual hangout for everyone' },
  { id: 2, name: 'Game Talk', category: 'general', description: 'Discuss strategies and tips' },
  { id: 3, name: 'Dating Hub', category: 'dating', description: 'Connect with others', requiresAgeVerification: true },
  { id: 4, name: 'Match & Meet', category: 'dating', description: 'Find your player two', requiresAgeVerification: true },
  { id: 5, name: 'Strategy Corner', category: 'interest', description: 'Deep dive into tactics' },
  { id: 6, name: 'Sports Arena', category: 'interest', description: 'Talk sports and compete' },
  { id: 7, name: 'Pro Gamer Lounge', category: 'interest', description: 'Elite players only' },
];

export const ROOM_CATEGORIES = [
  { id: 'general', name: 'General', icon: '💬' },
  { id: 'dating', name: 'Dating/Match', icon: '💕' },
  { id: 'interest', name: 'Interest-Based', icon: '🎯' },
  { id: 'secret', name: 'Secret Spaces', icon: '🔒' },
];
