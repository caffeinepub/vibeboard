export interface GameInfo {
  id: number;
  name: string;
  description: string;
  icon: string;
}

export const GAMES: GameInfo[] = [
  { id: 1, name: 'Ludo', description: 'Classic board game', icon: '🎲' },
  { id: 2, name: 'Chess', description: 'Strategic warfare', icon: '♟️' },
  { id: 3, name: 'Carrom', description: 'Strike and pocket', icon: '🎯' },
  { id: 4, name: 'Uno', description: 'Card matching fun', icon: '🃏' },
  { id: 5, name: '8-Ball Pool', description: 'Cue sports classic', icon: '🎱' },
  { id: 6, name: 'Rummy', description: 'Meld and win', icon: '🂡' },
  { id: 7, name: 'Arcade Cricket', description: 'Hit boundaries', icon: '🏏' },
];
