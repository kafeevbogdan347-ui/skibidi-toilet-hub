import React, { createContext, useContext, useState, useEffect } from 'react';

export type ResponseLength = 'short' | 'balanced' | 'detailed';
export type FontSize = 'small' | 'medium' | 'large';
export type CharacterPersonality = 'canonical' | 'friendly' | 'battle' | 'funny';

export interface AppSettings {
  responseLength: ResponseLength;
  fontSize: FontSize;
  personality: CharacterPersonality;
  soundEnabled: boolean;
  hapticFeedback: boolean;
}

interface SettingsContextType {
  settings: AppSettings;
  updateSetting: <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => void;
  resetSettings: () => void;
  isSettingsOpen: boolean;
  openSettings: () => void;
  closeSettings: () => void;
}

const DEFAULT_SETTINGS: AppSettings = {
  responseLength: 'balanced', // Полный, богатый лором и тактикой ответ по умолчанию
  fontSize: 'medium',
  personality: 'canonical',
  soundEnabled: true,
  hapticFeedback: true,
};

const STORAGE_KEY = 'skibidi_app_global_settings_v4';

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export const SettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<AppSettings>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return { ...DEFAULT_SETTINGS, ...parsed };
      }
    } catch {
      // ignore
    }
    return DEFAULT_SETTINGS;
  });

  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);

  // Apply font size class to document root
  useEffect(() => {
    try {
      const root = document.documentElement;
      root.classList.remove('font-size-small', 'font-size-medium', 'font-size-large');
      root.classList.add(`font-size-${settings.fontSize}`);
    } catch {
      // ignore
    }
  }, [settings.fontSize]);

  const updateSetting = <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => {
    setSettings((prev) => {
      const next = { ...prev, [key]: value };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const resetSettings = () => {
    setSettings(DEFAULT_SETTINGS);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_SETTINGS));
    } catch {
      // ignore
    }
  };

  const openSettings = () => setIsSettingsOpen(true);
  const closeSettings = () => setIsSettingsOpen(false);

  return (
    <SettingsContext.Provider
      value={{
        settings,
        updateSetting,
        resetSettings,
        isSettingsOpen,
        openSettings,
        closeSettings,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = (): SettingsContextType => {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
};
