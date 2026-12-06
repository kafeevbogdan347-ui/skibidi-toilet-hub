export type SectionId = 'chat' | 'episodes' | 'exclusive' | 'news';

export type FactionId = 'all' | 'cameramen' | 'speakermen' | 'tvmen' | 'skibidi' | 'astro' | 'neutral';

export type CharacterCategory =
  | 'all'
  | 'titans'
  | 'elites'
  | 'infantry'
  | 'vehicles'
  | 'mutants'
  | 'bosses'
  | 'special'
  | 'neutral';

export type CharacterId = string;

export interface CharacterInfo {
  id: CharacterId;
  indexNumber: number;
  name: string;
  nameEn?: string;
  role: string;
  roleEn?: string;
  faction: FactionId;
  factionName: string;
  factionNameEn?: string;
  category?: CharacterCategory;
  categoryName?: string;
  categoryNameEn?: string;
  status: string;
  statusEn?: string;
  lore?: string;
  loreEn?: string;
  abilities?: string[];
  abilitiesEn?: string[];
  aliases?: string[];
  weaknesses?: string[];
  appearances?: string[];
  trivia?: string[];
  avatarIcon: string;
  accentColor: string;
  borderAccent: string;
  badge: string;
  badgeEn?: string;
  initialMessage: string;
  initialMessageEn?: string;
  hudType: 'cctv' | 'speaker' | 'plasma' | 'thx' | 'skibidi' | 'astro' | 'secret';
  tags?: string[];
}

export type WikiCategoryTag =
  | 'all'
  | 'helmets'
  | 'hdvg'
  | 'balaclava'
  | 'buzzsaw'
  | 'flying'
  | 'armed'
  | 'alive'
  | 'killed_by_titan'
  | 'real_people'
  | 'cameos'
  | 'camo'
  | 'background'
  | 'antagonists';

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: string;
}

export interface GroupChatMessage {
  id: string;
  senderId: string; // 'user' or character id
  senderName: string;
  role: 'user' | 'character' | 'system';
  avatarIcon: string;
  faction?: FactionId;
  text: string;
  timestamp: string;
}

export interface DailyPointsState {
  totalPoints: number;
  currentStreak: number;
  highestStreak: number;
  lastLoginDate: string | null;
  claimedToday: boolean;
  history: PointLog[];
}

export interface PointLog {
  id: string;
  date: string;
  points: number;
  description: string;
}

export interface SectionInfo {
  id: SectionId;
  title: string;
  shortDesc: string;
  badge: string;
  iconName: 'MessageSquare' | 'Film' | 'Sparkles' | 'Flame';
  themeColor: string;
  accentBorder: string;
  bgGlow: string;
  previewFeatures: string[];
}

export interface AllianceRank {
  minPoints: number;
  title: string;
  titleEn?: string;
  fraction: 'Альянс' | 'Элита' | 'Титаны';
  fractionEn?: string;
  icon: string;
  color: string;
}

export interface EpisodeInfo {
  id: number;
  title: string;
  titleEn?: string;
  saga: string;
  sagaEn?: string;
  sagaId: string;
  duration?: string;
  description: string;
  descriptionEn?: string;
  keyEvents: string[];
  keyEventsEn?: string[];
  featuredCharacters: string[];
  youtubeId: string;
  thumbnailUrl?: string;
  battleOutcome?: 'Альянс' | 'Скибидисты' | 'Астро' | 'Перемирие' | 'Ловушка';
  battleOutcomeEn?: string;
}

export interface UserStats {
  messagesCount: number;
  directMessagesCount: number;
  groupMessagesCount: number;
  voiceCallsCount: number;
  episodesWatchedCount: number;
  quizzesTakenCount: number;
  totalPoints: number;
  rankTitle: string;
  streakDays: number;
}

export interface UserDossier {
  callsign: string;
  faction: FactionId;
  rankTitle?: string;
  bio?: string;
}

export interface UserProfile {
  uid: string;
  email?: string | null;
  callsign: string;
  avatarIcon: string;
  faction: FactionId;
  createdAt: string;
  lastActiveAt: string;
  isAnonymous?: boolean;
  stats: UserStats;
  bio?: string;
}

export type LeaderboardFilter = 'messages' | 'episodes' | 'points';

export interface LeaderboardEntry {
  uid: string;
  callsign: string;
  avatarIcon: string;
  faction: FactionId;
  messagesCount: number;
  episodesWatchedCount: number;
  totalPoints: number;
  rankTitle: string;
  isCurrentUser?: boolean;
  lastActiveAt?: string;
}

