import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { UserProfile, UserStats, LeaderboardEntry, LeaderboardFilter, FactionId } from '../types';
import { safeStorage } from '../utils/storage';

const STORAGE_PROFILE_KEY = 'skibidi_hub_agent_profile_v2';
const STORAGE_GUEST_UID_KEY = 'skibidi_hub_guest_uid_v2';
const STORAGE_ACCOUNTS_KEY = 'skibidi_hub_agent_vault_accounts_v3';

interface StoredAccount {
  uid: string;
  email: string;
  passwordHash: string;
  callsign: string;
  faction: FactionId;
  avatarIcon: string;
  createdAt: string;
  profile: UserProfile;
}

function hashPassword(password: string): string {
  let hash = 0;
  for (let i = 0; i < password.length; i++) {
    const char = password.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0;
  }
  return 'sk_' + Math.abs(hash).toString(36) + '_' + password.length;
}

function getStoredAccounts(): Record<string, StoredAccount> {
  return safeStorage.getJSON<Record<string, StoredAccount>>(STORAGE_ACCOUNTS_KEY, {});
}

function saveStoredAccount(account: StoredAccount): void {
  const all = getStoredAccounts();
  all[account.email.toLowerCase().trim()] = account;
  safeStorage.setJSON(STORAGE_ACCOUNTS_KEY, all);
}

function updateStoredAccountProfile(profile: UserProfile): void {
  if (!profile.email) return;
  const accounts = getStoredAccounts();
  const key = profile.email.toLowerCase().trim();
  if (accounts[key]) {
    accounts[key].profile = profile;
    accounts[key].callsign = profile.callsign;
    accounts[key].faction = profile.faction;
    accounts[key].avatarIcon = profile.avatarIcon;
    safeStorage.setJSON(STORAGE_ACCOUNTS_KEY, accounts);
  }
}

interface AuthContextType {
  user: UserProfile;
  isLoggedIn: boolean;
  loading: boolean;
  authError: string | null;
  clearError: () => void;
  registerWithEmail: (
    email: string,
    pass: string,
    callsign: string,
    faction: FactionId,
    avatarIcon: string,
    bio?: string,
  ) => Promise<boolean>;
  loginWithEmail: (email: string, pass: string) => Promise<boolean>;
  quickRegister: (callsign?: string, faction?: FactionId, avatarIcon?: string, bio?: string) => Promise<boolean>;
  loginAsGuest: (callsign?: string, faction?: FactionId, avatarIcon?: string, bio?: string) => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (updates: Partial<UserProfile>) => Promise<void>;
  recordMessageSent: (isDirect: boolean) => void;
  incrementStat: (key: keyof UserStats, amount?: number) => void;
  updateStats: (updates: Partial<UserStats>) => void;
  fetchLeaderboard: (filter: LeaderboardFilter) => Promise<LeaderboardEntry[]>;
}

const DEFAULT_STATS: UserStats = {
  messagesCount: 0,
  directMessagesCount: 0,
  groupMessagesCount: 0,
  voiceCallsCount: 0,
  episodesWatchedCount: 0,
  quizzesTakenCount: 0,
  totalPoints: 100,
  rankTitle: 'Полевой Оперативник',
  streakDays: 1,
};

export function calculateStatsPoints(stats: UserStats): number {
  const baseRecruitBonus = 100;
  const msgXP = (stats.messagesCount || 0) * 10;
  const callXP = (stats.voiceCallsCount || 0) * 25;
  const episodeXP = (stats.episodesWatchedCount || 0) * 30;
  const quizXP = (stats.quizzesTakenCount || 0) * 50;
  return baseRecruitBonus + msgXP + callXP + episodeXP + quizXP;
}

export function calculateRankTitle(points: number, isEn: boolean = false): string {
  if (points >= 3000) return isEn ? 'Astro War Legend' : 'Легенда Войны с Астро';
  if (points >= 1500) return isEn ? 'Citadel Commander' : 'Командор Цитадели';
  if (points >= 750) return isEn ? 'Assault Captain' : 'Капитан Спецназа Альянса';
  if (points >= 300) return isEn ? 'Vanguard Officer' : 'Офицер Авангарда';
  if (points >= 100) return isEn ? 'Field Operative' : 'Полевой Оперативник';
  return isEn ? 'Cadet Scout' : 'Новобранец Разведки';
}

const CANONICAL_LEADERBOARD_BOTS: LeaderboardEntry[] = [
  {
    uid: 'bot-plungerman',
    callsign: 'Вантузмен • Plungerman',
    avatarIcon: '🪠',
    faction: 'cameramen',
    messagesCount: 342,
    episodesWatchedCount: 80,
    totalPoints: 4850,
    rankTitle: 'Легенда Войны с Астро',
  },
  {
    uid: 'bot-tvwoman',
    callsign: 'ТВ Вумен • Elite Comm',
    avatarIcon: '📺',
    faction: 'tvmen',
    messagesCount: 289,
    episodesWatchedCount: 79,
    totalPoints: 4120,
    rankTitle: 'Командор Цитадели',
  },
  {
    uid: 'bot-darkspeaker',
    callsign: 'Дарк Спикермен • Dagger',
    avatarIcon: '🔊',
    faction: 'speakermen',
    messagesCount: 245,
    episodesWatchedCount: 77,
    totalPoints: 3490,
    rankTitle: 'Капитан Спецназа Альянса',
  },
  {
    uid: 'bot-berserkermutant',
    callsign: 'Берсерк Мутант 2.0',
    avatarIcon: '🧬',
    faction: 'skibidi',
    messagesCount: 198,
    episodesWatchedCount: 78,
    totalPoints: 2980,
    rankTitle: 'Капитан Спецназа Альянса',
  },
  {
    uid: 'bot-camerastryder',
    callsign: 'Камера-Страйдер HQ',
    avatarIcon: '📷',
    faction: 'cameramen',
    messagesCount: 164,
    episodesWatchedCount: 75,
    totalPoints: 2450,
    rankTitle: 'Офицер Авангарда',
  },
  {
    uid: 'bot-astrodetainer',
    callsign: 'Перехватчик Детейнер',
    avatarIcon: '🛸',
    faction: 'astro',
    messagesCount: 142,
    episodesWatchedCount: 74,
    totalPoints: 2150,
    rankTitle: 'Офицер Авангарда',
  },
  {
    uid: 'bot-camerawoman',
    callsign: 'Камера-Вумен Sniper',
    avatarIcon: '🎯',
    faction: 'cameramen',
    messagesCount: 118,
    episodesWatchedCount: 70,
    totalPoints: 1780,
    rankTitle: 'Офицер Авангарда',
  },
  {
    uid: 'bot-scoutspeaker',
    callsign: 'Спикермен-Рядовой',
    avatarIcon: '📻',
    faction: 'speakermen',
    messagesCount: 88,
    episodesWatchedCount: 65,
    totalPoints: 1250,
    rankTitle: 'Полевой Оперативник',
  },
];

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function getOrCreateGuestId(): string {
  let guestId = safeStorage.get(STORAGE_GUEST_UID_KEY);
  if (!guestId) {
    guestId = 'guest-' + Math.random().toString(36).substring(2, 11);
    safeStorage.set(STORAGE_GUEST_UID_KEY, guestId);
  }
  return guestId;
}

function cleanCallsign(cs: string | undefined | null): string {
  if (!cs || typeof cs !== 'string') return 'Полевой Агент Камерамен';
  // Strip trailing technical hash codes like #DTCP, #1234, etc.
  const cleaned = cs.replace(/\s*#[A-Za-z0-9_-]+$/, '').trim();
  return cleaned || 'Полевой Агент Камерамен';
}

function createDefaultGuestProfile(): UserProfile {
  const guestId = getOrCreateGuestId();
  return {
    uid: guestId,
    email: null,
    callsign: 'Полевой Агент Камерамен',
    avatarIcon: '📷',
    faction: 'cameramen',
    createdAt: new Date().toISOString(),
    lastActiveAt: new Date().toISOString(),
    isAnonymous: true,
    stats: { ...DEFAULT_STATS },
    bio: 'Оперативник Альянса. Специализируюсь на анти-паразитических операциях и тактической поддержке.',
  };
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile>(() => {
    const saved = safeStorage.getJSON<UserProfile | null>(STORAGE_PROFILE_KEY, null);
    if (saved && saved.uid && saved.stats) {
      // Auto-sanitize existing profiles from raw technical hash codes (e.g. "Агент-Камера #DTCP" -> "Агент-Камера")
      if (saved.callsign && /#[A-Za-z0-9_-]+$/.test(saved.callsign)) {
        saved.callsign = cleanCallsign(saved.callsign);
        safeStorage.setJSON(STORAGE_PROFILE_KEY, saved);
      }
      return saved;
    }
    return createDefaultGuestProfile();
  });

  const [loading, setLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const clearError = useCallback(() => setAuthError(null), []);

  // Persist user profile locally whenever it changes
  useEffect(() => {
    safeStorage.setJSON(STORAGE_PROFILE_KEY, user);
    updateStoredAccountProfile(user);
  }, [user]);

  // Register with Email / Identifier and Password in local vault
  const registerWithEmail = async (
    emailOrLogin: string,
    pass: string,
    callsign: string,
    faction: FactionId,
    avatarIcon: string,
    bio?: string,
  ): Promise<boolean> => {
    setLoading(true);
    setAuthError(null);

    const rawInput = emailOrLogin.trim();
    if (!rawInput) {
      setLoading(false);
      setAuthError('Введите Email или позывной для регистрации.');
      return false;
    }
    if (pass.length < 4) {
      setLoading(false);
      setAuthError('Пароль должен содержать не менее 4 символов.');
      return false;
    }

    const normEmail = rawInput.includes('@')
      ? rawInput.toLowerCase()
      : `${rawInput.toLowerCase().replace(/[^a-z0-9_]/gi, '') || 'agent'}@skibidi.net`;

    // Check if account already exists in local vault
    const existingAccounts = getStoredAccounts();
    if (existingAccounts[normEmail]) {
      setLoading(false);
      setAuthError('Этот логин или Email уже зарегистрирован. Перейдите во вкладку «Вход».');
      return false;
    }

    const finalUid = 'agent-' + Date.now() + '-' + Math.random().toString(36).substring(2, 8);
    const finalCallsign = callsign.trim() || `Агент-${rawInput.split('@')[0]}`;

    const initialStats: UserStats = {
      ...DEFAULT_STATS,
      totalPoints: 100,
      rankTitle: calculateRankTitle(100),
    };

    const newProfile: UserProfile = {
      uid: finalUid,
      email: normEmail,
      callsign: finalCallsign,
      avatarIcon: avatarIcon || '📷',
      faction: faction || 'cameramen',
      createdAt: new Date().toISOString(),
      lastActiveAt: new Date().toISOString(),
      isAnonymous: false,
      stats: initialStats,
      bio: bio?.trim() || 'Оперативник Альянса. Специализируюсь на анти-паразитических операциях и тактической поддержке.',
    };

    // Save in local agent account vault
    saveStoredAccount({
      uid: finalUid,
      email: normEmail,
      passwordHash: hashPassword(pass),
      callsign: finalCallsign,
      faction: newProfile.faction,
      avatarIcon: newProfile.avatarIcon,
      createdAt: newProfile.createdAt,
      profile: newProfile,
    });

    safeStorage.setJSON(STORAGE_PROFILE_KEY, newProfile);
    setUser(newProfile);
    setLoading(false);
    return true;
  };

  // Quick 1-click Agent Registration
  const quickRegister = async (
    callsign?: string,
    faction?: FactionId,
    avatarIcon?: string,
    bio?: string,
  ): Promise<boolean> => {
    setLoading(true);
    setAuthError(null);

    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const autoEmail = `field_agent_${Date.now()}_${randomSuffix}@skibidi.net`;
    const autoPass = `agent_${randomSuffix}`;
    const autoCallsign = callsign?.trim() || `Оперативник Альянса`;

    const res = await registerWithEmail(
      autoEmail,
      autoPass,
      autoCallsign,
      faction || 'cameramen',
      avatarIcon || '📷',
      bio,
    );
    setLoading(false);
    return res;
  };

  // Login with Email or Login
  const loginWithEmail = async (emailOrLogin: string, pass: string): Promise<boolean> => {
    setLoading(true);
    setAuthError(null);

    const rawInput = emailOrLogin.trim();
    if (!rawInput) {
      setLoading(false);
      setAuthError('Введите Email или позывной для входа.');
      return false;
    }
    if (!pass) {
      setLoading(false);
      setAuthError('Введите пароль.');
      return false;
    }

    const normEmail = rawInput.toLowerCase();
    const synthEmail = normEmail.includes('@')
      ? normEmail
      : `${normEmail.replace(/[^a-z0-9_]/gi, '') || 'agent'}@skibidi.net`;

    const existingAccounts = getStoredAccounts();
    const localAccount =
      existingAccounts[normEmail] ||
      existingAccounts[synthEmail] ||
      Object.values(existingAccounts).find(
        (acc) => acc.callsign.toLowerCase() === rawInput.toLowerCase(),
      );

    if (localAccount) {
      if (localAccount.passwordHash === hashPassword(pass)) {
        const fullProfile: UserProfile = {
          ...localAccount.profile,
          isAnonymous: false,
          lastActiveAt: new Date().toISOString(),
        };
        setUser(fullProfile);
        safeStorage.setJSON(STORAGE_PROFILE_KEY, fullProfile);
        setLoading(false);
        return true;
      } else {
        setLoading(false);
        setAuthError('Неверный пароль. Проверьте правильность введённых данных.');
        return false;
      }
    }

    setLoading(false);
    setAuthError('Аккаунт с таким Email или логином не найден. Перейдите во вкладку «Регистрация».');
    return false;
  };

  // Login as Field Guest
  const loginAsGuest = async (
    callsign?: string,
    faction?: FactionId,
    avatarIcon?: string,
    bio?: string,
  ) => {
    setLoading(true);
    setAuthError(null);
    const localId = getOrCreateGuestId();
    const guestProfile: UserProfile = {
      uid: localId,
      email: null,
      callsign: callsign?.trim() || 'Полевой Агент Камерамен',
      avatarIcon: avatarIcon || '📷',
      faction: faction || 'cameramen',
      createdAt: new Date().toISOString(),
      lastActiveAt: new Date().toISOString(),
      isAnonymous: false,
      stats: {
        ...DEFAULT_STATS,
        totalPoints: 100,
        rankTitle: calculateRankTitle(100),
      },
      bio:
        bio?.trim() ||
        'Оперативник Альянса. Специализируюсь на анти-паразитических операциях и тактической поддержке.',
    };
    setUser(guestProfile);
    safeStorage.setJSON(STORAGE_PROFILE_KEY, guestProfile);
    setLoading(false);
  };

  // Logout
  const logout = async () => {
    setLoading(true);
    const guest = createDefaultGuestProfile();
    setUser(guest);
    safeStorage.setJSON(STORAGE_PROFILE_KEY, guest);
    setLoading(false);
  };

  // Update profile fields
  const updateProfile = async (updates: Partial<UserProfile>) => {
    setUser((prev) => {
      const updated: UserProfile = {
        ...prev,
        ...updates,
        lastActiveAt: new Date().toISOString(),
      };
      safeStorage.setJSON(STORAGE_PROFILE_KEY, updated);
      updateStoredAccountProfile(updated);
      return updated;
    });
  };

  // Record a sent message with atomic, accurate counting
  const recordMessageSent = useCallback((isDirect: boolean) => {
    setUser((prev) => {
      const nextMessages = (prev.stats.messagesCount || 0) + 1;
      const nextDirect = isDirect
        ? (prev.stats.directMessagesCount || 0) + 1
        : prev.stats.directMessagesCount || 0;
      const nextGroup = !isDirect
        ? (prev.stats.groupMessagesCount || 0) + 1
        : prev.stats.groupMessagesCount || 0;

      const nextStats: UserStats = {
        ...prev.stats,
        messagesCount: nextMessages,
        directMessagesCount: nextDirect,
        groupMessagesCount: nextGroup,
      };

      const totalPoints = calculateStatsPoints(nextStats);
      nextStats.totalPoints = totalPoints;
      nextStats.rankTitle = calculateRankTitle(totalPoints);

      const updatedProfile: UserProfile = {
        ...prev,
        lastActiveAt: new Date().toISOString(),
        stats: nextStats,
      };

      safeStorage.setJSON(STORAGE_PROFILE_KEY, updatedProfile);
      updateStoredAccountProfile(updatedProfile);
      return updatedProfile;
    });
  }, []);

  // Increment user stat (e.g. voiceCallsCount, quizzesTakenCount, etc.)
  const incrementStat = useCallback((key: keyof UserStats, amount = 1) => {
    setUser((prev) => {
      const currentVal = typeof prev.stats[key] === 'number' ? (prev.stats[key] as number) : 0;
      const nextVal = currentVal + amount;

      const nextStats: UserStats = {
        ...prev.stats,
        [key]: nextVal,
      };

      const totalPoints = calculateStatsPoints(nextStats);
      nextStats.totalPoints = totalPoints;
      nextStats.rankTitle = calculateRankTitle(totalPoints);

      const updatedProfile: UserProfile = {
        ...prev,
        lastActiveAt: new Date().toISOString(),
        stats: nextStats,
      };

      safeStorage.setJSON(STORAGE_PROFILE_KEY, updatedProfile);
      updateStoredAccountProfile(updatedProfile);
      return updatedProfile;
    });
  }, []);

  // Update specific user stats (e.g. episodesWatchedCount)
  const updateStats = useCallback((updates: Partial<UserStats>) => {
    setUser((prev) => {
      const nextStats: UserStats = { ...prev.stats, ...updates };
      const totalPoints = calculateStatsPoints(nextStats);
      nextStats.totalPoints = totalPoints;
      nextStats.rankTitle = calculateRankTitle(totalPoints);

      const updatedProfile: UserProfile = {
        ...prev,
        lastActiveAt: new Date().toISOString(),
        stats: nextStats,
      };

      safeStorage.setJSON(STORAGE_PROFILE_KEY, updatedProfile);
      updateStoredAccountProfile(updatedProfile);
      return updatedProfile;
    });
  }, []);

  // Backward compatible leaderboard fetcher
  const fetchLeaderboard = async (filter: LeaderboardFilter): Promise<LeaderboardEntry[]> => {
    const userEntry: LeaderboardEntry = {
      uid: user.uid,
      callsign: user.callsign,
      avatarIcon: user.avatarIcon,
      faction: user.faction,
      messagesCount: user.stats.messagesCount,
      episodesWatchedCount: user.stats.episodesWatchedCount,
      totalPoints: user.stats.totalPoints,
      rankTitle: user.stats.rankTitle,
      isCurrentUser: true,
      lastActiveAt: user.lastActiveAt,
    };

    const combinedMap = new Map<string, LeaderboardEntry>();
    CANONICAL_LEADERBOARD_BOTS.forEach((bot) => combinedMap.set(bot.uid, bot));
    combinedMap.set(user.uid, userEntry);

    const allEntries = Array.from(combinedMap.values());
    allEntries.sort((a, b) => {
      if (filter === 'messages') return b.messagesCount - a.messagesCount;
      if (filter === 'episodes') return b.episodesWatchedCount - a.episodesWatchedCount;
      return b.totalPoints - a.totalPoints;
    });

    return allEntries;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoggedIn: !user.isAnonymous,
        loading,
        authError,
        clearError,
        registerWithEmail,
        loginWithEmail,
        quickRegister,
        loginAsGuest,
        logout,
        updateProfile,
        recordMessageSent,
        incrementStat,
        updateStats,
        fetchLeaderboard,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
