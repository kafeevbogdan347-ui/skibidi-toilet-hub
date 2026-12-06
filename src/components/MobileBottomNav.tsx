import React from 'react';
import { LayoutGrid, Users, ShieldAlert, Film, Radio, Sparkles, Settings } from 'lucide-react';
import { ScreenState } from '../App';
import { useLanguage } from '../context/LanguageContext';
import { useSettings } from '../context/SettingsContext';

interface MobileBottomNavProps {
  currentScreen: ScreenState;
  onNavigate: (screen: ScreenState) => void;
  isChatActive?: boolean;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  currentScreen,
  onNavigate,
  isChatActive = false,
}) => {
  const { language } = useLanguage();
  const { openSettings } = useSettings();
  const isRu = language === 'ru';

  // Do not show on mobile when inside an active 1-on-1 chat to leave space for keyboard and input
  if (isChatActive) {
    return null;
  }

  const navItems = [
    {
      id: 'menu' as ScreenState,
      label: isRu ? 'Меню' : 'Menu',
      icon: LayoutGrid,
      color: 'text-zinc-200',
      activeColor: 'text-red-400 bg-red-950/60 border-red-500/40',
    },
    {
      id: 'characters' as ScreenState,
      label: isRu ? 'Герои' : 'Heroes',
      icon: Users,
      badge: '217+',
      badgeColor: 'bg-red-600/80 text-white',
      color: 'text-zinc-200',
      activeColor: 'text-red-400 bg-red-950/60 border-red-500/40',
    },
    {
      id: 'interrogation' as ScreenState,
      label: isRu ? 'Детектив' : 'Detective',
      icon: ShieldAlert,
      badge: isRu ? 'ИГРА' : 'GAME',
      badgeColor: 'bg-purple-600 text-white animate-pulse',
      color: 'text-zinc-200',
      activeColor: 'text-purple-400 bg-purple-950/60 border-purple-500/40',
    },
    {
      id: 'episodes' as ScreenState,
      label: isRu ? 'Серии' : 'Episodes',
      icon: Film,
      color: 'text-zinc-200',
      activeColor: 'text-cyan-400 bg-cyan-950/60 border-cyan-500/40',
    },
    {
      id: 'squad' as ScreenState,
      label: isRu ? 'Отряд' : 'Squad',
      icon: Radio,
      color: 'text-zinc-200',
      activeColor: 'text-amber-400 bg-amber-950/60 border-amber-500/40',
    },
  ];

  return (
    <nav
      id="mobile-bottom-navbar"
      aria-label="Mobile Navigation"
      className="fixed bottom-0 left-0 right-0 z-40 sm:hidden border-t border-zinc-800/90 bg-zinc-950/95 backdrop-blur-xl shadow-[0_-8px_32px_rgba(0,0,0,0.85)]"
      style={{
        paddingBottom: 'max(0.4rem, env(safe-area-inset-bottom, 0.4rem))',
      }}
    >
      <div className="flex items-center justify-around px-1.5 pt-1.5 pb-0.5">
        {navItems.map((item) => {
          const isActive = currentScreen === item.id;
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              id={`btn-mobile-nav-${item.id}`}
              onClick={() => onNavigate(item.id)}
              className={`group relative flex flex-1 flex-col items-center justify-center py-1 px-1 rounded-xl transition-all duration-200 active:scale-95 ${
                isActive ? 'text-white' : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {/* Active Indicator Glow / Pill */}
              <div
                className={`relative flex h-8 w-11 items-center justify-center rounded-xl transition-all duration-200 ${
                  isActive
                    ? item.activeColor + ' border shadow-inner'
                    : 'bg-transparent group-hover:bg-zinc-900/60'
                }`}
              >
                <Icon className={`h-4.5 w-4.5 ${isActive ? '' : 'text-zinc-400'}`} />
                {/* Badge if present */}
                {item.badge && (
                  <span
                    className={`absolute -top-1 -right-1 px-1 py-0.2 rounded-full text-[8px] font-black font-mono shadow ${item.badgeColor}`}
                  >
                    {item.badge}
                  </span>
                )}
              </div>
              <span
                className={`mt-0.5 text-[10px] font-bold tracking-tight transition-colors ${
                  isActive ? 'text-white font-extrabold' : 'text-zinc-400'
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}

        {/* Settings Quick Access */}
        <button
          id="btn-mobile-nav-settings"
          onClick={openSettings}
          className="group relative flex flex-1 flex-col items-center justify-center py-1 px-1 rounded-xl transition-all duration-200 active:scale-95 text-zinc-400 hover:text-zinc-200"
          title={isRu ? 'Настройки' : 'Settings'}
        >
          <div className="flex h-8 w-11 items-center justify-center rounded-xl transition-all group-hover:bg-zinc-900/60">
            <Settings className="h-4.5 w-4.5 text-zinc-400 group-hover:text-red-400" />
          </div>
          <span className="mt-0.5 text-[10px] font-bold tracking-tight text-zinc-400">
            {isRu ? 'Опции' : 'Opts'}
          </span>
        </button>
      </div>
    </nav>
  );
};
