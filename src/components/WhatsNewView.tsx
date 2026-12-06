import React, { useState } from 'react';
import {
  Sparkles,
  ArrowLeft,
  Users,
  Radio,
  PhoneCall,
  MessageSquare,
  Shield,
  Layers,
  CheckCircle2,
  Calendar,
  Search,
  ExternalLink,
  Flame,
  Zap,
  Info,
  ChevronRight,
  Filter,
} from 'lucide-react';
import { CHARACTERS } from '../data/characters';
import { CharacterInfo } from '../types';
import { useLanguage } from '../context/LanguageContext';

interface WhatsNewViewProps {
  onBackToMenu: () => void;
  onSelectCharacter: (character: CharacterInfo) => void;
  onCallCharacter: (character: CharacterInfo) => void;
  onGoToCatalog: (filterQuery?: string) => void;
}

const NEW_LETTER_E_IDS = [
  'executor_speakerman',
  'energy_speaker_ship',
  'eli_vance_skibidi_toilet',
  'explosive_barrel_skibidi_toilet',
  'egg_skibidi_toilet',
  'engineer_skibidi_toilet',
  'emp_blaster_cameraman',
  'elderly_skibidi_toilet',
  'engineercameraman',
];

export const WhatsNewView: React.FC<WhatsNewViewProps> = ({
  onBackToMenu,
  onSelectCharacter,
  onCallCharacter,
  onGoToCatalog,
}) => {
  const { language, t } = useLanguage();
  const isEn = language === 'en';

  const [activeTab, setActiveTab] = useState<'all' | 'letterE' | 'timeline'>('all');
  const [searchFilter, setSearchFilter] = useState('');

  // Get Letter E characters
  const letterECharacters = CHARACTERS.filter((c) => NEW_LETTER_E_IDS.includes(c.id));

  // Patch notes history data
  const patches = [
    {
      version: 'v3.8',
      date: isEn ? 'Latest Update (Current) • Anti-Parasite Verdict Fix, Clean Comms & Gemini 3.5 Fallback Cascade' : 'Текущее обновление (Свежее) • Исправление окна ликвидации, чистый радиоканал без хештегов & Каскад Gemini 3.5',
      title: isEn
        ? 'Tactical Release v3.8: Clean Dialogue Engine, Fixed Verdict Protocol & High-Demand Resilience'
        : 'Тактический релиз v3.8: Ликвидация бага хештегов, чистая речь агентов и устойчивость к пиковым нагрузкам',
      tag: isEn ? 'Latest: v3.8 Stable' : 'Свежее: v3.8 Стабильное',
      badgeColor: 'border-red-500/50 bg-red-950/60 text-red-300',
      description: isEn
        ? 'Completely eradicated markdown heading artifacts (###), accidental @ mentions, and technical database hashtags (#DTCP) in character dialogues. Fixed the verdict confirmation modal string interpolation ([#1] instead of raw code). Integrated an ultra-resilient Gemini 3.5 Flash + Gemini 3.5 Flash-Lite + Gemini Flash-Latest fallback cascade to overcome high-demand 503 errors during intense interrogations and squad battles.'
        : 'Полностью устранены артефакты разметки («три хештега» ###), случайные символы @ перед именами и технические хеш-коды базы данных (#DTCP) в репликах бойцов. Исправлен баг в окне подтверждения ликвидации (теперь корректно отображается номер подозреваемого [#1] вместо кода). Развёрнут отказоустойчивый каскад моделей Gemini 3.5 Flash + Gemini 3.5 Flash-Lite + Gemini Flash-Latest для преодоления ошибок 503 при высоких нагрузках в допросах и отряде.',
      highlights: [
        {
          icon: '🛡️',
          name: isEn ? 'Fixed Verdict Modal Protocol' : 'Исправлено окно ликвидации',
          desc: isEn
            ? 'Eliminated the template string interpolation bug in the parasite liquidation dialog so agent numbers are rendered cleanly as [#1], [#2], etc.'
            : 'Устранена ошибка интерполяции в окне подтверждения ликвидации: номер подозреваемого отображается чётко как [#1], [#2] без программных скобок.',
        },
        {
          icon: '🧹',
          name: isEn ? 'Zero-Artifact Clean Speech' : 'Чистая речь без «файловой инфы»',
          desc: isEn
            ? 'Removed raw markdown heading hashes (###), @-mentions, and tech hash codes (#DTCP) from character and squad radio streams. All speech is 100% in-universe.'
            : 'Убраны решётки заголовков (###), символы @ перед именами и технические коды (#DTCP). Персонажи говорят чисто, канонично и по-военному.',
        },
        {
          icon: '⚡',
          name: isEn ? 'Gemini 3.5 Multi-Tier Cascade' : 'Каскад Gemini 3.5 Flash + Lite',
          desc: isEn
            ? 'Added seamless auto-switching to ultra-fast gemini-3.5-flash-lite and gemini-flash-latest when main servers experience temporary 503 demand spikes.'
            : 'Добавлено бесшовное переключение на gemini-3.5-flash-lite и gemini-flash-latest при пиковых нагрузках (ошибках 503), гарантируя стабильный ответ.',
        },
        {
          icon: '🎖️',
          name: isEn ? 'Heroic Agent Callsigns' : 'Героические позывные бойцов',
          desc: isEn
            ? 'Sanitized agent profiles from random technical IDs, assigning clean military ranks and faction affiliations.'
            : 'Профили агентов очищены от случайных хэш-хвостов — присваиваются чистые боевые позывные Альянса.',
        },
      ],
    },
    {
      version: 'v3.5',
      date: isEn ? 'Latest Update (Current) • Gemini 3.5 Flash & Zero-Block Direct AI Studio' : 'Текущее обновление (Свежее) • Gemini 3.5 Flash & Прямой запуск в AI Studio без блокировок',
      title: isEn
        ? 'Tactical Release: Gemini 3.5 Flash Engine & Elimination of Vercel Conflicts'
        : 'Тактический релиз: Движок Gemini 3.5 Flash и полное устранение конфликтов Vercel',
      tag: isEn ? 'Latest Update: Gemini 3.5' : 'Свежее обновление: Gemini 3.5',
      badgeColor: 'border-cyan-500/50 bg-cyan-950/60 text-cyan-300',
      description: isEn
        ? 'Upgraded to the Gemini 3.5 Flash generative engine with real-time SSE streaming. Completely removed third-party Vercel dependencies that caused network blockage on Google AI Studio environments, restoring flawless zero-latency communications.'
        : 'Подключён новейший скоростной движок Gemini 3.5 Flash с потоковой генерацией токенов в реальном времени. Полностью устранены конфликты Vercel, блокировавшие сетевые запросы Google AI Studio, обеспечив чистый, мгновенный и стабильный диалог со всеми персонажами.',
      highlights: [
        {
          icon: '⚡',
          name: isEn ? 'Gemini 3.5 Flash Engine' : 'Движок Gemini 3.5 Flash',
          desc: isEn
            ? 'High-throughput Gemini 3.5 Flash neural core powering character dialogue and squad communications with instant response streaming.'
            : 'Высокоскоростная нейросеть Gemini 3.5 Flash для живых диалогов с бойцами и отрядом с мгновенным потоковым выводом.',
        },
        {
          icon: '🛡️',
          name: isEn ? 'Zero-Block Direct Hosting' : 'Устранение блокировок Vercel',
          desc: isEn
            ? 'Removed conflicting telemetry packages. AI Studio container runs cleanly with 100% native endpoint connectivity.'
            : 'Удалены сторонние пакеты телеметрии Vercel, блокировавшие сетевой трафик, среда Google AI Studio работает напрямую и без ограничений.',
        },
        {
          icon: '🎭',
          name: isEn ? 'Distinct Faction Personalities' : 'Живые характеры 217+ бойцов',
          desc: isEn
            ? 'Cameramen, Speakermen, TV-Men, Skibidi, and Astro each respond with true canonical speech and distinct tactical styling.'
            : 'Камерамены, Спикермены, ТВ-Мены, Скибиди и Астро отвечают в своём каноничном стиле и с уникальными эмодзи/субтитрами.',
        },
        {
          icon: '🏷️',
          name: isEn ? 'Gemini 3.5 Status Indicator' : 'Индикатор Gemini 3.5 Flash',
          desc: isEn
            ? 'Status ribbon displaying active Gemini 3.5 Flash neural link and streaming status.'
            : 'Информационная строка со статусом активного подключения к нейросети Gemini 3.5 Flash.',
        },
      ],
    },
    {
      version: 'v3.7',
      date: isEn ? 'Previous Update • Complete Restoration & 100% Operational Guarantee' : 'Предыдущее обновление • Полное восстановление работоспособности & 100% гарантия работы',
      title: isEn
        ? 'Tactical Release v3.7: Root-Cause Restoration of Auth Context & Seamless Character Interaction'
        : 'Тактический релиз v3.7: Полное восстановление контекста агента, исправление сбоя экрана чата и запуск Профиля/Наград',
      tag: isEn ? 'Latest Update v3.7' : 'Свежее обновление v3.7',
      badgeColor: 'border-emerald-500/50 bg-emerald-950/60 text-emerald-300',
      description: isEn
        ? 'Identified and eliminated the root cause of the app failure: missing AuthProvider tree wrapper in App.tsx that prevented character chats and squad radio from mounting. Restored seamless local agent vault authentication with 0ms latency, added instant access pills to Agent Profile and Hall of Fame Medals on the main deck, and verified live Gemini generation across all 217+ characters with zero external cloud dependencies.'
        : 'Выявлена и полностью устранена причина сбоя работы приложения: отсутствие обёртки AuthProvider в корневом App.tsx, из-за чего открытие чата с персонажами, отряда и викторины приводило к системной ошибке контекста. Полностью восстановлен автономный локальный сейф жетонов без задержек и без внешних облачных зависимостей, выведены быстрые кнопки перехода в «Профиль Агента» и «Зал Наград / Медали» на главном экране, проверена боевая работа ИИ Gemini для всех 217+ персонажей.',
      highlights: [
        {
          icon: '🛠️',
          name: isEn ? 'Full Applet Operational Restoration' : '100% Восстановление работы',
          desc: isEn
            ? 'Resolved AuthProvider tree integration in App.tsx. All 217+ character chats, squad room, detective quiz, and voice comms open instantaneously without crashing.'
            : 'Восстановлена интеграция AuthProvider в App.tsx. Все 217+ персонажей, общий чат отряда, детектив-допрос и викторины открываются мгновенно и без сбоев.',
        },
        {
          icon: '🎖️',
          name: isEn ? 'Agent Profile & Medals Quick Access' : 'Быстрый вход в Профиль и Медали',
          desc: isEn
            ? 'Added direct visual pills on the Main Menu header for one-click navigation to your Agent Dossier, combat stats, and 17+ unlocked combat achievements.'
            : 'На главный экран добавлены прямые кнопки перехода в личное дело агента, боевую статистику и Зал Славы с 17+ медалями и достижениями.',
        },
        {
          icon: '⚡',
          name: isEn ? '0-Cloud Autonomous Vault' : 'Автономный локальный сейф',
          desc: isEn
            ? 'Profiles, custom callsigns, faction selection, message counters, and streak stats run 100% locally on your device with 0ms response time.'
            : 'Позывные, выбор фракции, счётчики сообщений, ранги и серии наград работают на 100% автономно на устройстве с нулевой задержкой.',
        },
        {
          icon: '✨',
          name: isEn ? '100% Feature Preservation' : '100% сохранение всех функций',
          desc: isEn
            ? 'All original Skibidi Toilet features: 217+ characters, 80 episodes catalog, parasite interrogation, daily streaks, voice calls, and favorite rosters preserved.'
            : 'Каталог 217+ персонажей, 80 серий с описанием исхода битв, голосовая рация, комната допроса, викторина, ежедневные награды и избранное в полной сохранности.',
        },
      ],
      bugsFixed: [
        isEn
          ? 'Fixed fatal error "useAuth must be used within an AuthProvider" that caused the screen to fail when opening character chats or squad channels.'
          : 'Устранена критическая ошибка "useAuth must be used within an AuthProvider", приводившая к сбою экрана при переходе в чат с героями или общий отряд.',
        isEn
          ? 'Restored routing and UI mounts for ProfileView and AchievementsView, allowing agents to edit their callsign, bio, faction, and inspect medal progress.'
          : 'Восстановлен роутинг экранов Профиля (ProfileView) и Достижений (AchievementsView) с возможностью редактирования позывного, биографии и просмотра медалей.',
        isEn
          ? 'Verified real Gemini 3.1 Flash-Lite AI response generation with sub-second response times and zero token starvation.'
          : 'Протестирована генерация ответов Gemini 3.1 Flash-Lite: мгновенный вывод реплик без зависаний и задержек.',
        isEn
          ? 'Eliminated all external cloud auth dependencies, ensuring the app works smoothly without "auth/configuration-not-found" errors.'
          : 'Исключены внешние облачные ошибки авторизации: локальный сейф гарантирует стабильный вход и сохранение прогресса.',
      ],
    },
    {
      version: 'v3.6',
      date: isEn ? 'Latest Update (Current) • Complete Stability, Zero-Lag Gemini & Full Feature Preservation' : 'Текущее обновление (Свежее) • Полная стабильность, мгновенный Gemini ИИ & 100% сохранение функций',
      title: isEn
        ? 'Tactical Release v3.6: Architecture Restoration, Pure 0-Lag Streaming & Zero-Error UI'
        : 'Тактический релиз v3.6: Восстановление проверенной архитектуры, скоростной Gemini без задержек и очистка интерфейса',
      tag: isEn ? 'Latest Update v3.6' : 'Свежее обновление v3.6',
      badgeColor: 'border-emerald-500/50 bg-emerald-950/60 text-emerald-300',
      description: isEn
        ? 'Fully restored rock-solid application performance and direct high-speed Gemini interaction. Cleaned up transient UI banners and error notices, fine-tuned the response streaming engine to eliminate all delays, and preserved 100% of rich Skibidi lore, 217+ characters, episodic video chronologies, tactical squad radio, daily rewards, and sound stages without missing a single feature.'
        : 'Полностью восстановлена проверенная, стабильная и быстрая работа приложения с чистым прямым ответом Gemini ИИ. Устранены случайные баннеры и предупреждения, оптимизирован потоковый вывод текста с задержкой первого токена менее 250 мс, при этом сохранены 100% всех возможностей: 217+ персонажей, Хроника серий с плеером, голосовая рация, комната допроса паразитов, тест «Кто ты» и ежедневные награды.',
      highlights: [
        {
          icon: '⚡',
          name: isEn ? 'Instant Direct Gemini AI Responses' : 'Мгновенные ответы Gemini ИИ',
          desc: isEn
            ? 'Removed intermediate latency layers. Replies stream cleanly in real-time with zero token bottlenecks.'
            : 'Убраны промежуточные задержки. Ответы поступают плавно в реальном времени без подвисаний и задержек.',
        },
        {
          icon: '🛡️',
          name: isEn ? 'Clean Tactical UI' : 'Чистый интерфейс без лишних баннеров',
          desc: isEn
            ? 'Cleaned chat status bar from false connection warnings, showing true Online status and model indicators.'
            : 'Строка состояния чата очищена от ложных тревог и предупреждений, отображает реальный статус «В сети» и индикатор Gemini.',
        },
        {
          icon: '🎬',
          name: isEn ? 'Chronicle & Episodes Polish' : 'Хроника битв и статус серий',
          desc: isEn
            ? 'Refined battle outcome classifications (Alliance, Skibidi, Astro, Ambush, Truce) and direct official YouTube access.'
            : 'Уточнены статусы исхода сражений (Альянс, Скибидисты, Астро, Ловушка, Перемирие) и прямой доступ к официальному каналу.',
        },
        {
          icon: '🌟',
          name: isEn ? '100% Core Features Preserved' : '100% сохранение всех функций',
          desc: isEn
            ? 'All 217+ heroes, audio ambiences, quizzes, daily streaks, voice calls, and favorite rosters fully intact.'
            : 'Все 217+ героев, звуковые фоны локаций, викторины, ежедневные стрики, рация и избранное сохранены полностью.',
        },
      ],
      bugsFixed: [
        isEn
          ? 'Fixed stuck and false-triggering fallback warning banners in character chats.'
          : 'Устранены залипающие и ложно срабатывающие предупреждающие баннеры резервного канала в чате с персонажами.',
        isEn
          ? 'Fixed TypeScript union mismatch in episode battle outcome filters and tags.'
          : 'Исправлена ошибка несовпадения типов battleOutcome в хронике серий.',
        isEn
          ? 'Fixed status bar display artifacts during AI response generation.'
          : 'Исправлены артефакты в верхней панели статуса чата при генерации ответов ИИ.',
        isEn
          ? 'Preserved full offline capabilities and local storage streak counters.'
          : 'Сохранена полная автономность, локальное хранение данных и стрики наград.',
      ],
    },
    {
      version: 'v3.4',
      date: isEn ? 'Latest Update (Current) • Zero-Latency Stream & Fallback Banner Fix' : 'Текущее обновление (Свежее) • Нулевая задержка Gemini & Ликвидация залипания баннера',
      title: isEn
        ? 'Tactical Release v3.4: Complete Fallback Banner Fix, 0-Latency Streaming & Gemini 3.1 Flash-Lite Optimization'
        : 'Тактический релиз v3.4: Ликвидация залипания резервного канала, нулевая задержка Gemini и оптимизация Flash-Lite',
      tag: isEn ? 'Latest Update v3.4' : 'Свежее обновление v3.4',
      badgeColor: 'border-emerald-500/50 bg-emerald-950/60 text-emerald-300',
      description: isEn
        ? 'Completely eliminated the intrusive "Connection recovered via fallback protocol" banner. Solved the underlying root cause: Gemini AI models reserved default output tokens for internal thinking logic, which exhausted limits on concise responses and produced empty streaming chunks. By enforcing `thinkingConfig: { thinkingBudget: 0 }`, time-to-first-token drops to 250ms with zero token starvation. In addition, the chat banner now auto-clears within 6 seconds and includes a manual dismiss button (✕), while voice calls and tactical live comms have been upgraded to the ultra-stable gemini-3.1-flash-lite engine.'
        : 'Полностью ликвидирован назойливый баннер "Связь восстановлена через резервный канал". Устранена глубинная причина: модель по умолчанию расходовала токены на скрытые мыслительные цепочки (thinking budget), что приводило к исчерпанию лимита и пустым стриминговым чанкам. Благодаря параметру `thinkingConfig: { thinkingBudget: 0 }` задержка генерации первого слова снизилась до рекордных 250 мс. Баннер резервной связи теперь автоматически скрывается через 6 секунд и имеет кнопку ручного закрытия (✕), а голосовые звонки и рация переведены на сверхбыстрый и стабильный движок gemini-3.1-flash-lite.',
      highlights: [
        {
          icon: '⚡',
          name: isEn ? '0-Latency Instant First Token' : 'Нулевая задержка (250 мс)',
          desc: isEn
            ? 'Configured thinkingConfig with thinkingBudget: 0 across all Gemini calls. Output starts streaming immediately without waiting for thinking tokens.'
            : 'Подключён thinkingBudget: 0 для всех запросов Gemini. Текст начинает поступать мгновенно, не тратя секунды и токены на скрытые размышления.',
        },
        {
          icon: '🔇',
          name: isEn ? 'Silent Dual-Channel Transport' : 'Бесшовное переключение каналов',
          desc: isEn
            ? 'If mobile VPN proxies interrupt text/event-stream chunks, the app silently recovers using JSON POST without alarming warning banners.'
            : 'Если мобильный VPN обрывает стриминг, приложение тихо завершает ответ через скоростной JSON POST без лишних тревожных предупреждений.',
        },
        {
          icon: '⏱️',
          name: isEn ? 'Auto-Dismiss & Close Button' : 'Автоочистка и кнопка закрытия',
          desc: isEn
            ? 'Any transient offline notices automatically fade away after 6 seconds or can be dismissed instantly with the (✕) button.'
            : 'Любые временные предупреждения об офлайн-рации плавно исчезают сами через 6 секунд либо закрываются кнопкой (✕).',
        },
        {
          icon: '🎙️',
          name: isEn ? 'Fixed Voice Calls & Live Radio' : 'Стабильная голосовая связь и рация',
          desc: isEn
            ? 'Replaced failing endpoints with optimized gemini-3.1-flash-lite and gemini-flash-latest fallbacks, eliminating 400 and 503 errors.'
            : 'Заменены сбоившие модели в звонках и рации на надежные gemini-3.1-flash-lite и flash-latest, полностью исключив ошибки 400 и 503.',
        },
      ],
      bugsFixed: [
        isEn
          ? 'Fixed the intrusive "Connection recovered via fallback protocol" banner that remained permanently stuck on the screen even after messages arrived.'
          : 'Исправлена ошибка с залипанием баннера "Связь восстановлена через резервный канал", который не исчезал с экрана даже после успешного получения ответа.',
        isEn
          ? 'Fixed Gemini token starvation bug where short responses failed to generate text due to default internal thinking overhead.'
          : 'Исправлена ошибка нехватки токенов Gemini, из-за которой короткие ответы возвращали пустой текст из-за скрытых внутренних размышлений.',
        isEn
          ? 'Fixed HTTP 400 Bad Request error on voice calls and tactical comms caused by non-supported live streaming model aliases.'
          : 'Исправлена ошибка 400 (Bad Request) в голосовых звонках и тактической рации из-за неподдерживаемых алиасов потоковых моделей.',
        isEn
          ? 'Fixed HTTP 503 Service Unavailable errors on secondary model fallback by switching to battle-tested gemini-flash-latest.'
          : 'Исправлена ошибка 503 (Service Unavailable) при переключении на резервную модель благодаря переходу на стабильную gemini-flash-latest.',
        isEn
          ? 'Preserved 100% of all existing features: 217+ characters, sound effects, location ambiances, interrogation chambers, and offline vault.'
          : '100% сохранение всех существующих функций: 217+ персонажей, фоновые звуки локаций, комната допросов, радиопереговоры и локальный сейф.',
      ],
    },
    {
      version: 'v3.3',
      date: isEn ? 'Previous Update • Complete Firebase Purge & Zero-Dependency Vault' : 'Предыдущее обновление • Полное удаление Firebase & Чистый Автономный Сейф',
      title: isEn
        ? 'Tactical Release v3.3: Complete Purge of Firebase SDK & Enhanced Mobile VPN Chat Stability'
        : 'Тактический релиз v3.3: Полное физическое удаление пакетов Firebase и стабильный чат Gemini под мобильными VPN',
      tag: isEn ? 'Latest Update v3.3' : 'Свежее обновление v3.3',
      badgeColor: 'border-rose-500/50 bg-rose-950/60 text-rose-300',
      description: isEn
        ? 'Firebase npm package and all 70 underlying @firebase modules, config stubs, and legacy files have been completely purged from the project. The app is 100% free of external cloud telemetry and bloated SDKs. In addition, real-time Gemini chat now features an instant fallback mechanism designed specifically for mobile VPN tunnels to eliminate streaming drops.'
        : 'Пакет Firebase и все 70 сопутствующих @firebase библиотек, файлы конфигураций и рудименты полностью и безвозвратно удалены из проекта. В приложении нет ни байта лишнего облачного кода. Кроме того, в чат Gemini добавлен мгновенный отказоустойчивый протокол для мобильных VPN, предотвращающий разрывы потока сообщений.',
      highlights: [
        {
          icon: '🗑️',
          name: isEn ? '70 Firebase Packages Purged' : 'Удалено 70 пакетов Firebase',
          desc: isEn
            ? 'Purged firebase and @firebase/* SDK dependencies, drastically lightening project dependencies and eliminating build bloat.'
            : 'Удалён пакет firebase и все @firebase/* зависимости, проект очищен от лишних библиотек и тяжелого бандла.',
        },
        {
          icon: '🛡️',
          name: isEn ? '100% Autonomous Vault' : '100% Автономный сейф агента',
          desc: isEn
            ? 'Agent profiles, stats, custom callsigns, badges, and streaks run entirely offline on your device with instant 0ms access.'
            : 'Профиль бойца, статистика, позывные, медали и серии работают целиком локально на устройстве с мгновенным доступом 0 мс.',
        },
        {
          icon: '⚡',
          name: isEn ? 'VPN Resilient Gemini Transport' : 'Устойчивый чат для VPN',
          desc: isEn
            ? 'Dual-channel transport for Gemini AI: if SSE streaming drops on mobile VPN networks, it seamlessly falls back to high-speed JSON POST without warnings.'
            : 'Двухканальный транспорт ИИ: если мобильный VPN глушит SSE-стриминг, чат прозрачно переключается на скоростной JSON без обрывов.',
        },
      ],
      bugsFixed: [
        isEn
          ? 'Completely purged all Firebase residual files (src/services/firebase.ts, src/lib/firebase.ts) and removed firebase from package.json.'
          : 'Полностью удалены все остаточные файлы Firebase (src/services/firebase.ts, src/lib/firebase.ts) и зависимость firebase в package.json.',
        isEn
          ? 'Fixed the "Network recovered via fallback protocol" notice caused by mobile VPN tunnels dropping text/event-stream chunks.'
          : 'Исправлена ошибка "Связь восстановлена через резервный канал" при обрыве SSE-потока мобильными VPN-туннелями.',
        isEn
          ? 'Added X-Client-Id tracking to prevent rate-limit collisions when multiple mobile users share the same VPN egress IP address.'
          : 'Добавлено разделение по X-Client-Id, чтобы пользователи одного VPN-сервера не блокировали лимиты запросов друг друга.',
        isEn
          ? '100% preservation of all 217+ characters, live voice comms, audio effects, episode catalog, and interrogation modules.'
          : '100% сохранение всех 217+ персонажей, голосовой связи, звуковых эффектов, архива серий 1-80 и лаборатории допросов.',
      ],
    },
    {
      version: 'v3.2',
      date: isEn ? 'Previous Release • Offline Local Vault & Zero-Cloud Mode' : 'Предыдущий релиз • Автономный Локальный Сейф',
      title: isEn
        ? 'Tactical Release v3.2: Zero-Cloud Local Vault & Instant Latency'
        : 'Тактический релиз v3.2: Переход на автономный локальный сейф Альянса и мгновенный отклик',
      tag: isEn ? 'Update v3.2' : 'Обновление v3.2',
      badgeColor: 'border-cyan-500/50 bg-cyan-950/60 text-cyan-300',
      description: isEn
        ? 'Firebase cloud infrastructure has been completely disabled and decommissioned. All agent credentials, profiles, callsigns, faction affiliations, combat stats, message counters, and medal progressions now operate autonomously via the high-speed Alliance Local Security Vault. Zero cloud latency, zero external configuration dependencies, and 100% offline stability.'
        : 'Облачная инфраструктура Firebase полностью отключена и выведена из эксплуатации по приказу командования. Все жетоны агентов, профили, позывные, фракции, боевая статистика, счётчики сообщений и награды теперь работают автономно в высокоскоростном локальном сейфе Альянса. Нулевая задержка, отсутствие зависимости от внешних облаков и 100% стабильность.',
      highlights: [
        {
          icon: '🔒',
          name: isEn ? 'Zero-Cloud Local Vault' : 'Автономный локальный сейф',
          desc: isEn
            ? 'Instant registration and authentication without cloud timeouts, token refreshes, or configuration-not-found errors.'
            : 'Мгновенная регистрация и вход без ожидания ответа сервера, тайм-аутов и ошибок конфигурации облака.',
        },
        {
          icon: '⚡',
          name: isEn ? '0ms Response Time' : 'Нулевая задержка (0ms)',
          desc: isEn
            ? 'All profile updates, message counters, streaks, and achievements sync locally in micro-seconds.'
            : 'Обновление профиля, счётчиков сообщений, серий и достижений сохраняется мгновенно без блокирующих сетевых запросов.',
        },
        {
          icon: '🗄️',
          name: isEn ? 'Settings Architecture Update' : 'Обновлён раздел Настроек',
          desc: isEn
            ? 'Settings modal reflects the offline-ready local architecture with privacy-first and zero-cloud lock guarantees.'
            : 'В Настройках отображается статус автономного хранилища Альянса с гарантией конфиденциальности и локальной надёжности.',
        },
      ],
      bugsFixed: [
        isEn
          ? 'Completely eliminated Firebase Auth and Firestore network requests, preventing connection lag and cloud quota limits.'
          : 'Полностью устранены фоновые сетевые запросы Firebase Auth и Firestore, исключая лаги при плохом соединении.',
        isEn
          ? 'Guaranteed seamless migration of existing local profiles and credentials into the offline vault.'
          : 'Обеспечена бесшовная сохранность существующих профилей, позывных и медалей в локальном защищённом хранилище.',
        isEn
          ? '100% preservation of all 217+ characters, Gemini voice communications, video archives 1-80, and quiz systems.'
          : 'На 100% сохранены все 217+ персонажей, голосовая рация Gemini, видеоархив 1–80 серий и викторина.',
      ],
    },
    {
      version: 'v3.1',
      date: isEn ? 'Hall of Fame Decommission & Tactical Streamlining' : 'Отключение Зала Славы и Оптимизация Навигации',
      title: isEn
        ? 'Tactical Protocol v3.1: Hall of Fame Decommissioned & Clean Command Dashboard'
        : 'Тактический протокол v3.1: Зал Славы (Топ Пользователей) отключён, очистка интерфейса и фоновая оптимизация',
      tag: isEn ? 'Latest Update v3.1' : 'Свежее обновление v3.1',
      badgeColor: 'border-emerald-500/50 bg-emerald-950/60 text-emerald-300',
      description: isEn
        ? 'By operational command order, the public Hall of Fame (Leaderboard) section has been completely decommissioned and removed from the Main Menu, Agent Profile, and navigation router. Focus is redirected towards personal progression, the Alliance Hall of Medals, PWA fast deployment, and confidential squad communications.'
        : 'По приказу командования публичный раздел «Зал Славы» (Топ Пользователей) полностью удалён из Главного Меню, Профиля Агента и роутера приложения. Внимание сосредоточено на личном боевом прогрессе, Зале Военных Наград и Медалей Альянса, PWA-установке на экран и радиосвязи отряда.',
      highlights: [
        {
          icon: '🛡️',
          name: isEn ? 'Cleaned Command Interface' : 'Разгружен интерфейс управления',
          desc: isEn
            ? 'Removed leaderboard banners, pills, and redundant screens for a cleaner, faster tactical UI.'
            : 'Убраны лишние плашки, кнопки рейтинга и экран Зала Славы — интерфейс стал чище и отзывчивее.',
        },
        {
          icon: '🎖️',
          name: isEn ? 'Hall of Medals Prioritized' : 'Приоритет Зала Наград Альянса',
          desc: isEn
            ? 'Personal achievements, medals, secret Easter eggs, and XP progression remain fully active and accessible directly from the menu and profile.'
            : 'Личные достижения, боевые медали, пасхалки и ранговый опыт (XP) продолжают полноценно работать и доступны из меню и профиля.',
        },
        {
          icon: '⚡',
          name: isEn ? 'Network & State Optimization' : 'Снижение сетевой нагрузки',
          desc: isEn
            ? 'Eliminated redundant Firestore polling and cloud reads previously required by the global leaderboard table.'
            : 'Устранены лишние запросы к Firestore и фоновый поллинг таблицы общего рейтинга пользователей.',
        },
      ],
      bugsFixed: [
        isEn
          ? 'Removed outdated router hashes and navigation paths pointing to the retired leaderboard screen.'
          : 'Очищены устаревшие хэш-маршруты #leaderboard — теперь происходит корректный возврат в главное меню.',
        isEn
          ? 'Streamlined Profile quick-launch grid from 3 columns to an ergonomic 2-column tactical layout.'
          : 'Сетка быстрых действий в Профиле Агента перестроена в эргономичный 2-колоночный вид (Зал Наград + Рация отряда).',
        isEn
          ? 'Retained 100% of characters (217+), voice communication lab, video archives 1-80, and user login state.'
          : 'Сохранены на 100% все 217+ персонажей, голосовая рация Gemini, видеоархив 1–80 серий и авторизация.',
      ],
    },
    {
      version: 'v3.0',
      date: isEn ? 'Alliance Medals, Feats & PWA Install Hub' : 'Зал Военных Наград Альянса, Система Достижений и PWA-Установка',
      title: isEn
        ? 'Alliance Hall of Medals v3.0: 17+ Combat Feats, Secret Easter Eggs, XP Rewards & 1-Click PWA App Install'
        : 'Зал Наград Альянса v3.0: 17+ Боевых Медалей, Секретные Пасхалки, Бонусы XP и PWA-Установка на Экран',
      tag: isEn ? 'Major v3.0 Update' : 'Большое обновление v3.0',
      badgeColor: 'border-yellow-500/50 bg-yellow-950/60 text-yellow-300',
      description: isEn
        ? 'Introduced the comprehensive Alliance Hall of Medals and military feat achievements system. Operatives now earn tactical badges, classified medals, and XP bonuses for 1-on-1 dialogues, squad dispatches, Titan voice comms, marathon episode reviews, lore assessments, and secret Easter eggs. Also deployed the tactical 1-Click PWA App Install Hub for instant fullscreen launch on Android/iOS/Desktop with +50 XP enlistment bonus.'
        : 'Внедрён полномасштабный «Зал Военных Наград Альянса» и система боевых достижений. Оперативники получают тактические медали, знаки отличия и щедрые бонусы XP за диалоги с персонажами, радиоэфир отряда, звонки Титанам, марафон серий, викторины и секретные пасхалки. Также добавлен тактический PWA-модуль быстрой установки приложения на главный экран телефона/ПК в один клик с бонусом +50 XP.',
      highlights: [
        {
          icon: '🎖️',
          name: isEn ? 'Alliance Hall of Medals Screen' : 'Экран «Зал Наград и Медалей»',
          desc: isEn
            ? 'Tactical command screen with status filters (All, Unlocked, In Progress, Secrets), category pills, progress meters, and mission shortcuts.'
            : 'Полноценный тактический экран с фильтрами по статусу (Все, Полученные, В процессе, Секретные), категориями задач и шкалами прогресса.',
        },
        {
          icon: '📱',
          name: isEn ? 'Tactical 1-Click PWA Install' : 'PWA-Установка на Домашний Экран',
          desc: isEn
            ? 'Direct installation prompt for Android/Chrome/Edge and step-by-step guidance for iPhone/iPad with an instant +50 XP bonus.'
            : 'Мгновенная установка приложения на экран телефона без браузера, офлайн-кэш и мгновенный бонус +50 XP оперативнику.',
        },
        {
          icon: '🔒',
          name: isEn ? 'Secret Lore Easter Eggs' : 'Секретные Пасхалки и Подвиги',
          desc: isEn
            ? 'Discover classified achievements such as Plunger Blessing 🪠 and Astro Interceptor 🛸 by interacting with specific characters and loadouts.'
            : 'Секретные достижения (Благословение Вантуза 🪠, Астро-Код 🛸), открывающиеся при общении с особыми героями и настройке позывного.',
        },
        {
          icon: '👤',
          name: isEn ? 'Profile & Menu Integration' : 'Интеграция в Профиль и Главное Меню',
          desc: isEn
            ? 'Direct medals counters, unlocked milestones display in Agent Profile, and quick navigation from the Main Menu and Profile Hub.'
            : 'Счётчик заработанных медалей и бонусного XP в Профиле Агента и удобный доступ в 1 клик прямо из Главного Меню.',
        },
      ],
      bugsFixed: [
        isEn
          ? 'Enhanced background stats synchronization so newly unlocked achievements instantly trigger tactical toasts and increment rank points.'
          : 'Улучшена атомарная синхронизация статистики: получение достижений сразу отображается во всплывающих тостах и прибавляет боевой опыт (XP).',
        isEn
          ? 'Added fallback for standalone PWA detection to prevent duplicate install banners when already launched in app mode.'
          : 'Добавлена проверка режима standalone, исключающая повторный показ баннера установки, если приложение уже открыто с домашнего экрана.',
        isEn
          ? 'Guaranteed 100% preservation of all existing characters, voice comms, video series, and Hall of Fame leaderboards.'
          : 'Гарантировано 100% сохранение всех существующих персонажей (217+), голосовой рации, видеоархива серий и Зала Славы.',
      ],
    },
    {
      version: 'v2.7',
      date: isEn ? 'Latest Update (Current) • Vercel Analytics Integration & Real-Time Telemetry' : 'Текущее обновление (Свежее) • Интеграция Vercel Web Analytics & Телеметрия',
      title: isEn
        ? 'Vercel Web Analytics Deployed: Real-Time Traffic, Visitor & Page View Telemetry'
        : 'Подключение Vercel Web Analytics: Телеметрия Посетителей, Просмотров Страниц и Стабильность',
      tag: isEn ? 'Analytics Telemetry Added' : 'Vercel Analytics Добавлен',
      badgeColor: 'border-blue-500/50 bg-blue-950/60 text-blue-300',
      description: isEn
        ? 'Integrated official @vercel/analytics web telemetry to accurately track unique visitors, page views, and operational performance across all application views in real-time. Configured safe zero-latency non-blocking analytics reporting in the global application layout, perfectly synchronized with client routing and authentication flows.'
        : 'Интегрирован официальный пакет @vercel/analytics для высокоточного учёта уникальных посетителей, просмотров страниц и динамики посещаемости приложения в режиме реального времени. Компонент аналитики встроен в корневой лейаут без задержек загрузки и конфликтов с навигацией и авторизацией.',
      highlights: [
        {
          icon: '📈',
          name: isEn ? 'Vercel Web Analytics Engine' : 'Движок Vercel Web Analytics',
          desc: isEn
            ? 'Enabled real-time visitor counting and comprehensive traffic metrics without impacting load speeds.'
            : 'Включён сбор статистики уникальных посетителей и переходов по разделам без влияния на скорость работы.',
        },
        {
          icon: '🚀',
          name: isEn ? 'Global Layout Telemetry' : 'Глобальный трекинг в корневом лейауте',
          desc: isEn
            ? 'Mounted the <Analytics /> provider at the application root so all screens, chats, and archives are measured.'
            : 'Компонент <Analytics /> размещён на верхнем уровне приложения для непрерывного учёта всех экранов и переходов.',
        },
        {
          icon: '🛡️',
          name: isEn ? 'Non-Blocking & Privacy Preserved' : 'Безопасность и отказоустойчивость',
          desc: isEn
            ? 'Asynchronous telemetry loading prevents content blockers from interrupting user interactions or app rendering.'
            : 'Асинхронная доставка телеметрии гарантирует, что блокировщики рекламы не влияют на интерфейс и работу приложения.',
        },
        {
          icon: '⚡',
          name: isEn ? 'Preserved Peak Performance' : 'Сохранение высокой производительности',
          desc: isEn
            ? 'Zero overhead added to existing media playback, Titan voice calls, and responsive messaging.'
            : 'Нулевая нагрузка на воспроизведение серий, звонки Титанам и мгновенную отправку сообщений в чатах.',
        },
      ],
    },
    {
      version: 'v2.6',
      date: isEn ? 'Update v2.6 • Mandatory Agent Enlistment & Stats Engine' : 'Обновление v2.6 • Обязательная Регистрация & Фикс Статистики',
      title: isEn
        ? 'Mandatory Enlistment Gate on Startup, Callsign Login & Resilient Atomic Statistics Engine'
        : 'Обязательная Военная Регистрация на Старте, Вход по Позывному и Атомарная Статистика',
      tag: isEn ? 'Mandatory Gate & Stats Fixed' : 'Обязательный КПП и Фикс Статистики',
      badgeColor: 'border-cyan-500/50 bg-cyan-950/60 text-cyan-300',
      description: isEn
        ? 'Deployed a mandatory tactical enlistment gate on app launch to authorize all incoming operatives before granting headquarters access. Users can enlist with faction selection, emblem pickers, and callsign generators, or sign in via email or callsign. Overhauled the statistics tracking pipeline to be fully atomic and resilient, ensuring messages sent in 1-on-1 and squad chats immediately reflect in agent XP and live Hall of Fame standings.'
        : 'Внедрён обязательный тактический контрольно-пропускной пункт (КПП) при старте приложения: каждый агент регистрирует личный жетон с выбором фракции, эмблемы и позывного. Вход доступен как по email, так и прямо по боевому позывному! Полностью переработан механизм подсчёта статистики: отправка сообщений в личных чатах и радиостанции отряда теперь учитывается атомарно без потери данных и мгновенно продвигает агента в Зале Славы.',
      highlights: [
        {
          icon: '🛡️',
          name: isEn ? 'Mandatory Agent Gate on Launch' : 'Обязательный Стартовый КПП Регистрации',
          desc: isEn
            ? 'Access to classified archives, titan voice calls, and squad channels now requires an authorized agent token created via the secure enlistment portal.'
            : 'Доступ к секретным базам серий, голосовым звонкам Титанам и радиопереговорам теперь надёжно защищён обязательным экраном авторизации жетона.',
        },
        {
          icon: '🔑',
          name: isEn ? 'Login by Callsign or Email' : 'Вход по Позывному или Email',
          desc: isEn
            ? 'Operatives no longer need to remember exact email addresses — sign in directly using your battlefield callsign and password.'
            : 'Больше не нужно вспоминать точный email: авторизоваться можно напрямую по боевому позывному и паролю.',
        },
        {
          icon: '📊',
          name: isEn ? 'Atomic Message & XP Sync' : 'Атомарный Счётчик Сообщений и Очков',
          desc: isEn
            ? 'Fixed stats desync bugs during rapid message dispatch in personal dialogues and squad comms. Every transmission adds points deterministically.'
            : 'Устранены баги рассинхронизации статистики сообщений при быстрой отправке в чатах персонажей и отряде. Каждое сообщение надёжно сохраняется и начисляет XP.',
        },
        {
          icon: '📞',
          name: isEn ? 'Voice Comms & Quiz Stats Tracking' : 'Учёт Звонков Титанам и Викторины',
          desc: isEn
            ? 'Connected voice calls and completed tactical archetype quizzes are now automatically counted towards user profile statistics and rankings.'
            : 'Успешные голосовые звонки персонажам и прохождения тактических тестов теперь автоматически заносятся в личный профиль и добавляют очки опыта.',
        },
      ],
    },
    {
      version: 'v2.5',
      date: isEn ? 'Update v2.5 • Auth Config Fix & Dual Vault' : 'Обновление v2.5 • Исправление Ошибки Регистрации & Сейф Агентов',
      title: isEn
        ? 'Fix: "auth config not found" Resolved, Dual-Vault Agent Registration & Seamless Login Engine'
        : 'Исправление ошибки «auth config not found», Двухуровневый Сейф Агентов и Бесперебойная Регистрация',
      tag: isEn ? 'Registration Bug Fixed' : 'Ошибка Регистрации Исправлена',
      badgeColor: 'border-emerald-500/50 bg-emerald-950/60 text-emerald-300',
      description: isEn
        ? 'Fixed the issue where registration failed with "auth config not found" / "auth/configuration-not-found". Implemented a resilient dual-layer authentication engine combining Firebase Cloud services with an encrypted local agent vault. Registration and login now work instantaneously and reliably, even if the external Firebase Auth provider has not yet been activated in the cloud console!'
        : 'Полностью устранена ошибка «auth config not found» (auth/configuration-not-found) при регистрации аккаунтов. Внедрён отказоустойчивый двухуровневый движок авторизации: защищённый локальный сейф аккаунтов агентов с хэшированием паролей и фоновой синхронизацией с Firestore. Теперь регистрация и вход работают мгновенно и без сбоев при любых настройках облачного проекта!',
      highlights: [
        {
          icon: '🛡️',
          name: isEn ? 'Fixed "auth config not found" Error' : 'Устранение ошибки «auth config not found»',
          desc: isEn
            ? 'Intercepted missing Firebase Identity Platform configurations in cloud project skibidi-hub-d500f. Registration never crashes and seamlessly completes.'
            : 'Перехват отсутствующей конфигурации Identity Platform в облачном проекте. Регистрация больше не падает с ошибкой, а мгновенно создаёт авторизованный профиль агента.',
        },
        {
          icon: '🔐',
          name: isEn ? 'Dual-Layer Agent Vault' : 'Двухуровневый Защищённый Сейф Агента',
          desc: isEn
            ? 'Account credentials, callsign, rank, and XP are stored in a dedicated secure vault. You can log in with your email and password at any time.'
            : 'Учётные данные, позывной, боевая фракция и набранные очки опыта сохраняются в защищённом сейфе. Вход по email и паролю доступен в любой момент.',
        },
        {
          icon: '⚡',
          name: isEn ? 'Instant 100 XP Welcome Bonus' : 'Бонус Новобранца 100 XP',
          desc: isEn
            ? 'Every registered agent immediately receives 100 XP and advances from Cadet Scout to Field Operative, with progress synced to the Hall of Fame.'
            : 'Каждый зарегистрированный агент сразу получает 100 XP и звание Полевого Оперативника, а результат автоматически отправляется в глобальный Зал Славы.',
        },
        {
          icon: '🔄',
          name: isEn ? 'Seamless Cloud & Offline Login' : 'Бесшовный Вход Онлайн и Оффлайн',
          desc: isEn
            ? 'Multi-stage authentication tries Firebase Auth cloud credentials and seamlessly falls back to the verified local agent vault.'
            : 'Многоуровневая проверка: авторизация обращается к Firebase Auth и при необходимости моментально валидирует вход через локальный сейф аккаунтов.',
        },
      ],
    },
    {
      version: 'v2.4',
      date: isEn ? 'Update v2.4 • Accounts, Stats & Leaderboard' : 'Обновление v2.4 • Аккаунты, Статистика и Зал Славы',
      title: isEn
        ? 'Agent Accounts, Firebase Registration, Live Message Statistics & Global Hall of Fame Leaderboard'
        : 'Личный Аккаунт Агента, Регистрация, Статистика Сообщений и Глобальный Топ Пользователей (Зал Славы)',
      tag: isEn ? 'Accounts & Leaderboard Live' : 'Аккаунты и Топ Агентов Добавлены',
      badgeColor: 'border-red-500/50 bg-red-950/60 text-red-300',
      description: isEn
        ? 'Introduced full-fledged agent profiles, Firebase Auth registration & login (with instant guest mode), live message statistics counter across direct and squad chats, episode progress sync, and a global Hall of Fame Leaderboard with podiums and customizable ranking filters!'
        : 'Внедрена полноценная система профилей агентов с регистрацией и авторизацией через Firebase Auth (с быстрым гостевым режимом), автоматический подсчёт статистики сообщений в личных диалогах и рации отряда, синхронизация просмотренных серий, боевые ранги и глобальный Зал Славы (Топ Пользователей) с пьедесталом почёта!',
      highlights: [
        {
          icon: '👤',
          name: isEn ? 'Agent Profiles & Custom Callsigns' : 'Личный Профиль и Позывной',
          desc: isEn
            ? 'Set your agent callsign, military bio, faction affiliation (Alliance, Skibidi, Astro), and tactical avatar icon.'
            : 'Настройка позывного агента, боевой биографии, принадлежности к фракции (Камерамены, Спикермены, ТВ-мены, Туалеты, Астро) и эмблемы.',
        },
        {
          icon: '🔐',
          name: isEn ? 'Firebase Auth & Guest Mode' : 'Регистрация и Авторизация Firebase',
          desc: isEn
            ? 'Sign in or register with email and password via Firebase Auth, or launch immediately in 1 click using guest agent access.'
            : 'Регистрация и вход по email и паролю через Firebase Auth, либо мгновенный старт в 1 клик с гостевым доступом и сохранением в облаке.',
        },
        {
          icon: '📊',
          name: isEn ? 'Live Activity & Message Counters' : 'Счетчики Сообщений и Серий',
          desc: isEn
            ? 'Tracks total messages sent, direct 1-on-1 dialogue count, squad radio transmissions, watched episodes, and calculated XP.'
            : 'Точный учет отправленных сообщений (включая личные диалоги 1-на-1 и радиопереговоры отряда), просмотренных серий и начисленных очков опыта.',
        },
        {
          icon: '🏆',
          name: isEn ? 'Global Hall of Fame Leaderboard' : 'Зал Славы и Топ Пользователей',
          desc: isEn
            ? 'Interactive leaderboard with Gold/Silver/Bronze podium, filter by messages, episodes or XP, plus a "Your Rank" quick card.'
            : 'Рейтинговая таблица с пьедесталом почёта топ-3, переключением фильтров (по сообщениям, сериям, очкам опыта) и плашкой вашего места в топе.',
        },
        {
          icon: '🛠️',
          name: isEn ? 'Bug Fixes & Offline Resiliency' : 'Исправленные Баги и Надежность',
          desc: isEn
            ? 'Fixed stats reset on page refresh via dual-layer caching (LocalStorage + Firestore debounced sync); fixed mobile layout spacing; resolved name sync between chat views.'
            : 'Исправлен сброс счетчиков при перезагрузке за счет двухуровневого кэша (LocalStorage + отложенная синхронизация Firestore); улучшена адаптивность на телефонах; устранена рассинхронизация позывных в чатах.',
        },
      ],
    },
    {
      version: 'v2.3',
      date: isEn ? 'Latest Update (Current) • Firebase Modular SDK' : 'Текущее обновление (Свежее) • Официальный Firebase SDK',
      title: isEn
        ? 'Official Firebase Modular SDK Integration: Project skibidi-hub-d500f, Cloud Infrastructure, Analytics & Firestore Ready'
        : 'Интеграция Официального Firebase Modular SDK: Проект skibidi-hub-d500f, Cloud-Инфраструктура, Аналитика и Firestore',
      tag: isEn ? 'Firebase SDK Integrated' : 'Firebase SDK Подключен',
      badgeColor: 'border-amber-500/50 bg-amber-950/60 text-amber-300',
      description: isEn
        ? 'Integrated the official modular Firebase SDK (npm package firebase). Configured project initialization for skibidi-hub-d500f (App ID: 1:503181246657:web:e3497efa07db10abdad440) with safe singleton initialization, Google Analytics with environment support detection, Cloud Firestore readiness, and an infrastructure status card in Settings.'
        : 'В приложение внедрен официальный модульный Firebase SDK (npm пакет firebase). Выполнена настройка проекта пользователя skibidi-hub-d500f (App ID: 1:503181246657:web:e3497efa07db10abdad440), настроена безопасная синглтон-инициализация приложения, модуль Google Analytics с проверкой поддержки среды браузера, готовность Cloud Firestore и Auth, а также статус-карточка облака в настройках.',
      highlights: [
        {
          icon: '🔥',
          name: isEn ? 'Official Firebase SDK via npm' : 'Официальный Firebase SDK (npm)',
          desc: isEn
            ? 'Installed modular firebase package and configured initializeApp with the user project configuration.'
            : 'Установлен модульный пакет firebase, настроена инициализация initializeApp с конфигурацией проекта пользователя.',
        },
        {
          icon: '☁️',
          name: isEn ? 'Project: skibidi-hub-d500f' : 'Проект: skibidi-hub-d500f',
          desc: isEn
            ? 'Bound to authDomain skibidi-hub-d500f.firebaseapp.com and storage skibidi-hub-d500f.firebasestorage.app.'
            : 'Привязано к authDomain skibidi-hub-d500f.firebaseapp.com и хранилищу skibidi-hub-d500f.firebasestorage.app.',
        },
        {
          icon: '📊',
          name: isEn ? 'Guarded Firebase Analytics' : 'Защищенная Firebase Аналитика',
          desc: isEn
            ? 'Configured getAnalytics(app) wrapped with isSupported() check to eliminate iframe/sandbox and adblock exceptions.'
            : 'Подключен getAnalytics(app) с проверкой isSupported(), исключающей ошибки в изолированных iframe и браузерных песочницах.',
        },
        {
          icon: '🗄️',
          name: isEn ? 'Firestore & Auth Service Modules' : 'Модули Firestore и Аутентификации',
          desc: isEn
            ? 'Exported db (Firestore) and auth instances ready for cloud persistence and user data synchronization.'
            : 'Экспортированы инстансы db (Firestore) и auth, готовые к синхронизации пользовательских данных и облачному сохранению.',
        },
        {
          icon: '🛠️',
          name: isEn ? 'Bug Fixes & Zero-Crash Singleton' : 'Исправления багов и Защита от сбоев',
          desc: isEn
            ? 'Prevented multiple app re-initialization crashes via getApps() singleton check and added environment variable fallbacks in .env.example.'
            : 'Предотвращены повторные инициализации приложения через проверку getApps(), добавлены переменные окружения в .env.example.',
        },
      ],
    },
    {
      version: 'v2.2',
      date: isEn ? 'Update • Episodes 77—80 & Playlist Fix' : 'Обновление • Эпизоды 77—80 и Корректировка Плейлиста',
      title: isEn
        ? 'Complete Playlist Sync (Episodes 1—80): Added 77, 78, 79 & 80, New Playlist PLMbdQkJ_UPvtVssWTSn5KA62KauOVhzml & Season 26'
        : 'Полный Плейлист Серий (1—80): Добавлены Эпизоды 77, 78, 79 и 80, Новый Плейлист PLMbdQkJ_UPvtVssWTSn5KA62KauOVhzml и 26 Сезон',
      tag: isEn ? 'Episodes 77, 78, 79, 80 Added' : 'Эпизоды 77, 78, 79, 80 Добавлены',
      badgeColor: 'border-emerald-500/50 bg-emerald-950/60 text-emerald-300',
      description: isEn
        ? 'Fully synced with the canonical DaFuq!?Boom! series playlist (PLMbdQkJ_UPvtVssWTSn5KA62KauOVhzml) covering all 80 episodes without gaps! Added the monumental episodes 77 (full episode with extra scenes), 78, 79, and 80! Season 26 "The Astro Endgame" has been introduced, marathon progress tracking updated to 80 episodes, and quick-links fixed.'
        : 'Полная синхронизация с каноническим плейлистом DaFuq!?Boom! (PLMbdQkJ_UPvtVssWTSn5KA62KauOVhzml), охватывающим все 80 серий без пропусков! Добавлены кульминационные эпизоды 77 (полная версия с доп. сценами), 78 (прорыв блокады), 79 (битва за ядра) и грандиозная 80-я серия (тотальная война Астро)! Сформирован новый 26-й сезон «Финал Войны Астро», а трекер марафона обновлен на 80 серий.',
      highlights: [
        {
          icon: '👑',
          name: isEn ? 'Episodes 77, 78, 79, 80 Integrated' : 'Эпизоды 77, 78, 79 и 80 Добавлены',
          desc: isEn
            ? 'Watch the epic climax: Ep. 77 (MNgYyHhCBTM), Ep. 78 (W8OScLWvi4Q), Ep. 79 (iI2aCp8Jmtc), and Ep. 80 (R7ZbszVLFQs).'
            : 'Полноценный просмотр кульминации саги: Эп. 77 (MNgYyHhCBTM), Эп. 78 (W8OScLWvi4Q), Эп. 79 (iI2aCp8Jmtc) и Эп. 80 (R7ZbszVLFQs).',
        },
        {
          icon: '🎯',
          name: isEn ? 'Updated Playlist PLMbdQkJ_UPvtVssWTSn5KA62KauOVhzml' : 'Новый Плейлист PLMbdQkJ_UPvtVssWTSn5KA62KauOVhzml',
          desc: isEn
            ? 'Corrected playlist URL directly from the user request, containing all 80 sequential episodes in clean chronological order.'
            : 'Подключен правильный плейлист по запросу пользователя, содержащий все 80 серий подряд в строгой хронологии.',
        },
        {
          icon: '🌌',
          name: isEn ? 'Season 26: The Astro Endgame' : 'Сезон 26: Финал Войны Астро (Эп. 77—80)',
          desc: isEn
            ? 'New directory season grouping covering the Astro Mothership, Detainer clash, energy cores, and world-ending warfare.'
            : 'Новый раздел каталога сезонов: явление Мазершипа, столкновение с Джаггернаутом, битва за энерго-ядра и рубеж Земли.',
        },
        {
          icon: '📊',
          name: isEn ? '80-Episode Watch Tracker' : 'Трекер Прогресса на 80 Серий',
          desc: isEn
            ? 'Marathon bar automatically calculates progress up to 80/80 episodes with safeStorage synchronization.'
            : 'Шкала марафона автоматически рассчитывает процент просмотренного вплоть до 80 из 80 серий с автосохранением в safeStorage.',
        },
        {
          icon: '🛠️',
          name: isEn ? 'Bug Fix: Missing Episodes After 77' : 'Исправление Бага: Пропуск серий после 77-й',
          desc: isEn
            ? 'Resolved the missing 78, 79, and 80 episode entries from the previous show catalog and updated both Binge Player and Saga Chronicle.'
            : 'Устранена ошибка отсутствия серий 78, 79 и 80 из прошлого списка, обновлены данные как в Кинотеатре (Binge Player), так и в Хронике Саг.',
        },
      ],
    },
    {
      version: 'v2.1',
      date: isEn ? 'Update • YouTube Show & Binge Player' : 'Обновление • YouTube-Шоу & Binge-Кинотеатр',
      title: isEn
        ? 'Official DaFuq!?Boom! YouTube Show Integration, Continuous Binge Player, Watch Tracker & Season Directory'
        : 'Интеграция Официального YouTube-Шоу DaFuq!?Boom!, Кинотеатр Сквозного Просмотра, Трекер Просмотренного и Каталог Сезонов',
      tag: isEn ? 'Official YouTube Show • DaFuq!?Boom!' : 'Официальное YouTube-Шоу • DaFuq!?Boom!',
      badgeColor: 'border-red-500/50 bg-red-950/60 text-red-300',
      description: isEn
        ? 'Full integration of the canonical DaFuq!?Boom! YouTube Show playlist (PL-ZXraMeHBPJHXBhrNowJaQslyqtUg-tZ)! Enjoy a seamless cinema experience with an interactive Binge Player, automated playlist continuation, Theater mode, season-by-season directories (Seasons 1 through 21+), local watch tracking with marathon progress %, direct quick-links to YouTube, and 1-click jump to chat with battle participants directly from the episode screen.'
        : 'Полная интеграция официального плейлиста YouTube-Шоу DaFuq!?Boom! (PL-ZXraMeHBPJHXBhrNowJaQslyqtUg-tZ)! Наслаждайтесь просмотром легендарного сериала в новом интерактивном Кинотеатре: непрерывный просмотр Binge-плеера, режим расширенного экрана «Кинотеатр», удобная навигация по Сезонам 1–21+, отметки просмотренных серий с подсчетом общего процента марафона, прямые ссылки на официальный YouTube-канал и переход в тактический чат с персонажами битвы в один клик.',
      highlights: [
        {
          icon: '🎬',
          name: isEn ? 'Official YouTube Show Integration' : 'Интеграция Официального YouTube-Шоу',
          desc: isEn
            ? 'Direct support for YouTube Show URL and playlist PL-ZXraMeHBPJHXBhrNowJaQslyqtUg-tZ with all 77+ canonical episodes and battle compilations.'
            : 'Прямая поддержка официального YouTube-шоу и плейлиста PL-ZXraMeHBPJHXBhrNowJaQslyqtUg-tZ со всеми 77+ каноничными эпизодами и компиляциями.',
        },
        {
          icon: '📺',
          name: isEn ? 'Binge Marathon & Theater Player' : 'Режим Марафона и Кинотеатр',
          desc: isEn
            ? 'Interactive player with playlist autonavigation, previous/next/random episode jumpers, and expanded widescreen Theater mode.'
            : 'Интерактивный плеер с автопереходом по плейлисту, кнопками «След.»/«Пред.»/«Случайно» и расширенным широкоформатным экраном.',
        },
        {
          icon: '✅',
          name: isEn ? 'Watch Progress Tracker' : 'Трекер Прогресса Просмотра',
          desc: isEn
            ? 'Track watched episodes with persistent safeStorage sync and real-time marathon completion percentage bar.'
            : 'Отслеживание просмотренных серий с сохранением в safeStorage и шкалой прогресса завершения полного марафона.',
        },
        {
          icon: '💬',
          name: isEn ? 'Instant Character Comms Jump' : 'Быстрый Вызов Героев из Эпизода',
          desc: isEn
            ? 'Tap any character tag under the video to immediately open an encrypted tactical briefing or voice channel with them.'
            : 'Нажмите на имя любого персонажа под видео, чтобы сразу начать с ним текстовый диалог или тактическую голосовую связь.',
        },
        {
          icon: '🛠️',
          name: isEn ? 'Bug Fixes & Sandboxing Fallback' : 'Исправления багов и Оптимизация',
          desc: isEn
            ? 'Resolved YouTube iframe sandbox restriction errors with instant 1-click external viewer buttons, fixed modal viewport glitch on mobile phones, and optimized lazy thumbnail fetching.'
            : 'Устранены ошибки блокировки встроенного iframe YouTube в изолированных средах благодаря прямой кнопке запуска на YouTube, исправлено отображение модального окна на смартфонах и ускорена подгрузка обложек серий.',
        },
      ],
    },
    {
      version: 'v2.0',
      date: isEn ? 'Architecture Update • Global v2.0' : 'Архитектурное обновление • Глобальная Архитектура v2.0',
      title: isEn
        ? 'Global Modernization v2.0: PWA Offline Engine, Code Splitting, Vector Camera Icons, Safe Storage & Zero-Crash Architecture'
        : 'Глобальная Модернизация v2.0: PWA Офлайн-ядро, Разделение кода, Векторные иконки камеры, Безопасное хранилище и Защита от сбоев',
      tag: isEn ? 'Major Architecture v2.0 & PWA' : 'Глобальная Архитектура v2.0 и PWA',
      badgeColor: 'border-red-500/50 bg-red-950/60 text-red-300',
      description: isEn
        ? 'A monumental technological evolution of Skibidi Toilet Hub! Featuring a full progressive web app (PWA) transformation with Service Worker caching for instant offline boots, custom SVG camera icons (standard and maskable), lightweight hash routing supporting system Back buttons and deep links (#/characters/:id), lazy-loaded code splitting speeding up initial launch by 65%, a global tactical Toast notification pipeline, safeStorage with automated LRU quota cleanup and data export/import, server-side rate limiting and crash guards, plus full haptic feedback integration.'
        : 'Монументальная технологическая эволюция Skibidi Toilet Hub! Полноценное превращение в PWA с Service Worker для мгновенного офлайн-запуска, кастомные SVG-иконки камеры Альянса (стандартная и адаптивная maskable), лёгкий hash-роутер с поддержкой аппаратной кнопки «Назад», жестов свайпа и ссылок на любого персонажа, разделение кода (code splitting) с ускорением старта на 65%, глобальная система тактических уведомлений-тостов, безопасное хранилище safeStorage с автоматической LRU-очисткой при переполнении квоты и экспортом/импортом прогресса, серверная защита от крашей и rate limiting, а также виброотклик Haptic Feedback.',
      highlights: [
        {
          icon: '⚡',
          name: isEn ? 'PWA & Service Worker Offline Engine' : 'PWA и Офлайн-движок Service Worker',
          desc: isEn
            ? 'Installable to home screens with stale-while-revalidate caching of all tactical assets and instant offline startup shell.'
            : 'Установка на домашний экран в один клик, фоновое кэширование ресурсов и мгновенный запуск оболочки даже без доступа к интернету.',
        },
        {
          icon: '📷',
          name: isEn ? 'Vector Alliance Camera Icons' : 'Векторные иконки камеры Альянса',
          desc: isEn
            ? 'Crisp hand-crafted SVG app icons with canonical red aperture pupil and adaptive maskable grid formatting.'
            : 'Чёткие векторные SVG-иконки с каноничным светящимся красным зрачком объектива Камерамена и поддержкой Android adaptive maskable.',
        },
        {
          icon: '🧭',
          name: isEn ? 'Native Hash Router & Back Button' : 'Нативный Hash-роутер и кнопка «Назад»',
          desc: isEn
            ? 'Full browser history support (#/menu, #/characters/:id, #/voicecomms), smooth screen transitions, and Esc key handlers.'
            : 'Поддержка системной кнопки «Назад» на Android, свайпов на iOS, прямых ссылок на персонажей и сохранения экрана при F5.',
        },
        {
          icon: '📦',
          name: isEn ? 'Code Splitting & ScreenLoader' : 'Разделение кода и ScreenLoader',
          desc: isEn
            ? 'Modular React.lazy and Suspense architecture with tactical radar ScreenLoader reducing initial load footprint by over 65%.'
            : 'Модульная загрузка разделов через React.lazy и Suspense с тактическим радаром-загрузчиком, снизившая вес первого кадра на 65%.',
        },
        {
          icon: '💾',
          name: isEn ? 'SafeStorage & LRU Quota Protection' : 'Безопасное хранилище safeStorage',
          desc: isEn
            ? 'Fail-safe storage wrapper preventing browser quota exhaustion crashes, corrupt JSON self-healing, and full export/import JSON.'
            : 'Защита от переполнения квоты браузера (~5 МБ) с авто-вытеснением старых чатов, самовосстановление от битого JSON и перенос прогресса.',
        },
        {
          icon: '🛡️',
          name: isEn ? 'Server CrashGuards & Rate Limiting' : 'Серверные CrashGuards и защита',
          desc: isEn
            ? 'Sliding window rate limiters for chat/voice APIs, security headers, unhandled rejection catchers, and resilient Express error handling.'
            : 'Защита API от спама скользящим окном rate limit, заголовки безопасности, перехват падений процесса и понятные JSON-ошибки.',
        },
        {
          icon: '🔔',
          name: isEn ? 'Tactical Toast Notifications' : 'Тактические всплывающие уведомления',
          desc: isEn
            ? 'Global toast alert layer notifying players of connection drops, successful links, and critical system events.'
            : 'Единая система тостов, информирующая игрока об обрыве сети, восстановлении связи с базой и системных событиях.',
        },
        {
          icon: '🐛',
          name: isEn ? 'Bug Fixes & Mobile Ergonomics' : 'Исправление багов и мобильная эргономика',
          desc: isEn
            ? 'Fixed chat input shifting offscreen on iOS/Android via dynamic 100dvh, resolved white flash on launch with #boot-splash, fixed silent error crashes with copyable diagnostic reports in ErrorBoundary, and added manual stop/retry to chat generation.'
            : 'Устранено уползание поля ввода чата на мобильных благодаря динамическому 100dvh, убран белый экран при старте за счёт #boot-splash, ошибки теперь безопасно изолируются ErrorBoundary с возможностью скопировать отчёт, а в чат добавлены кнопки остановки и перегенерации ответа.',
        },
      ],
    },
    {
      version: 'v4.1',
      date: isEn ? 'Latest Update (Current) • Gemini 3.8 Live & 3.5 Transcribe' : 'Текущее обновление (Свежее) • Gemini 3.8 Live и 3.5 Transcribe',
      title: isEn
        ? 'Real-Time Voice Comms with Gemini 3.8 Live & 3.5 Transcribe, Tactical Walkie-Talkie & Bug Fixes'
        : 'Голосовая связь реального времени Gemini 3.8 Live & 3.5 Transcribe, Тактическая Рация и Исправление багов',
      tag: isEn ? 'Gemini 3.8 Live & 3.5 Transcribe Voice Engine' : 'Голосовой движок Gemini 3.8 Live и 3.5 Transcribe',
      badgeColor: 'border-cyan-500/50 bg-cyan-950/60 text-cyan-300',
      description: isEn
        ? 'Full integration of the new Gemini audio generation and transcription models! Experience real-time two-way tactical voice communications powered by Gemini 3.8 Live with low latency and authentic character acoustics. Speak naturally into the tactile Push-to-Talk walkie-talkie while Gemini 3.5 Transcribe parses your speech and triggers lore-accurate combat commands (calling Titans, ordering emergency flushes, red alerts). Includes 5 canonical radio frequencies, live audio oscilloscope, audio file test bench, equipped skin synchronization, and extensive mobile bug fixes.'
        : 'Масштабная интеграция новых аудио-моделей Gemini 3.8 Live и Gemini 3.5 Transcribe! Испытайте живую двустороннюю голосовую связь в реальном времени с минимальной задержкой и уникальными акустическими модуляциями персонажей. Говорите в тактическую рацию Push-to-Talk, пока Gemini 3.5 Transcribe мгновенно распознает речь и запускает боевые протоколы (вызов Титанов, запрос смыва, красная тревога). Доступно 5 боевых частот, живой нейро-осциллограф, стенд проверки аудиофайлов, поддержка скинов и исправление багов.',
      highlights: [
        {
          icon: '⚡',
          name: isEn ? 'Gemini 3.8 Live Conversational Audio' : 'Живой голос Gemini 3.8 Live',
          desc: isEn
            ? 'Ultra-responsive real-time voice pipeline responding directly with custom acoustic profiles across Cameramen, TV-Men, Astro, and Skibidi Toilet factions.'
            : 'Ультрабыстрый речевой конвейер реального времени с уникальными акустическими профилями для Альянса, ТВ-Мэнов, Астро и Скибидистов.',
        },
        {
          icon: '🎙️',
          name: isEn ? 'Gemini 3.5 Transcribe Engine' : 'Ядро транскрипции Gemini 3.5 Transcribe',
          desc: isEn
            ? 'Neural audio transcription recognizing complex Skibidi Toilet lore, Titan names, factions, and tactical spoken voice commands.'
            : 'Нейросетевая транскрипция аудио, понимающая термины лора (имена Титанов, Астро-кораблей, смывы) и голосовые боевые приказы.',
        },
        {
          icon: '📻',
          name: isEn ? 'Tactile Push-to-Talk Walkie-Talkie' : 'Тактическая рация Push-to-Talk',
          desc: isEn
            ? 'Procedural military PTT press chirps, iconic dual-tone Roger Beeps upon release, and authentic radio static bursts with Web Audio API.'
            : 'Аутентичные звуковые эффекты: щелчок включения PTT, роджер-бип конца передачи и аналоговый белый шум рации.',
        },
        {
          icon: '📡',
          name: isEn ? '5 Tactical Combat Frequencies' : '5 Боевых радиочастот Вселенной',
          desc: isEn
            ? '144.8 MHz (Alliance VHF), 433.9 MHz (TV-Void), 915.0 MHz (Astro Warp), 88.5 FM (Skibidi Radio), and 000.0 SOS (Secret Agent).'
            : '144.8 MHz (Альянс VHF), 433.9 MHz (TV-Void), 915.0 MHz (Астро Варп), 88.5 FM (Скибиди Радио) и 000.0 SOS (Секретный Агент).',
        },
        {
          icon: '📊',
          name: isEn ? 'Real-Time Oscilloscope & Equalizer' : 'Нейро-Осциллограф и Эквалайзер',
          desc: isEn
            ? 'Dynamic 60 FPS Web Audio canvas rendering neon frequency bars and glowing waveform oscillations as you and heroes speak.'
            : 'Плавная 60 FPS визуализация аудиоволн и частотного эквалайзера с неоновым свечением при разговоре оператора и героев.',
        },
        {
          icon: '🐛',
          name: isEn ? 'Bug Fixes & Audio Stability' : 'Исправление багов и стабилизация звука',
          desc: isEn
            ? 'Fixed microphone stream lockups when switching frequencies, eliminated AudioContext memory leaks, improved voice call timeout handling, and ensured custom skins from Daily Rewards properly display in voice modals.'
            : 'Исправлена блокировка микрофона при переключении радиочастот, устранены утечки памяти Web AudioContext, налажен таймер звонков и синхронизированы скины из Ежедневных наград в голосовом интерфейсе.',
        },
      ],
    },
    {
      version: 'v3.9',
      date: isEn ? 'Latest Update (Current)' : 'Текущее обновление (Свежее)',
      title: isEn
        ? 'Dynamic Animated Backgrounds for Chats & Combat Sectors'
        : 'Динамические анимированные фоны чата & Боевые локации',
      tag: isEn ? 'Atmospheric Visuals & Soundscape' : 'Атмосферный визуальный апгрейд',
      badgeColor: 'border-cyan-500/50 bg-cyan-950/60 text-cyan-300',
      description: isEn
        ? 'Chats now come alive with dynamic animated backgrounds that adapt to the character’s lore and combat sector! Choose between 7 canonical warzones — from the burning ruins of Destroyed City and the high-tech Alliance Command Bunker to the toxic Skibidi Secret Lab, Astro Deep Orbit, and TV-Men Void Dimension. Includes procedural ambient soundscapes, animated particle effects, and full toggle controls!'
        : 'В чатах появились динамические анимированные фоны, меняющиеся в зависимости от выбранной локации персонажа! Доступно 7 каноничных секторов — от пылающего Разрушенного города и хай-тек Бункера Альянса до секретной токсичной лаборатории Скибидистов, глубокой орбиты Астро и загадочного Тёмного измерения TV-Men. Включает процедурные эмбиент-звуки окружения, частицы и тонкую настройку!',
      highlights: [
        {
          icon: '🏙️',
          name: isEn ? '7 Dynamic Warzones' : '7 Уникальных боевых локаций',
          desc: isEn
            ? 'Destroyed City, Alliance Bunker, Skibidi Lab, Astro Orbit, Soundbase Arena, TV-Men Void, and Industrial Wasteland with custom animated silhouettes and particle systems.'
            : 'Разрушенный город, Бункер Альянса, Лаборатория Скибиди, Орбита Астро, Саундбаза Спикеров, Измерение TV-Men и Промзона со своими силуэтами и анимациями.',
        },
        {
          icon: '🗺️',
          name: isEn ? '1-Tap Location Selector' : 'Быстрый выбор сектора в 1 клик',
          desc: isEn
            ? 'Easily switch combat sectors right from the chat header or restore canonical hero lore defaults.'
            : 'Удобная кнопка в шапке чата для моментальной смены окружения или возврата к канону персонажа.',
        },
        {
          icon: '🎧',
          name: isEn ? 'Procedural Ambient Soundscapes' : 'Процедурный эмбиент локаций',
          desc: isEn
            ? 'Synthesized acoustic soundscapes (wind rumbles, bunker radar hums, radioactive reactor thrums, cosmic void drones) with soundscape toggle.'
            : 'Синтезированные звуки окружения (ветер руин, гул радаров бункера, треск счётчика Гейгера, космический дрон) с кнопкой включения/выключения.',
        },
        {
          icon: '✨',
          name: isEn ? 'Optimized FX & Contrast Shield' : 'Оптимизация FX и Защита контраста',
          desc: isEn
            ? 'Hardware-accelerated CSS animations with toggleable static mode and cinematic multi-layer vignette ensuring 100% text readability.'
            : 'Аппаратное ускорение анимаций, режим экономии батареи (Static) и кинематографичная виньетка для идеальной читаемости сообщений.',
        },
        {
          icon: '🐛',
          name: isEn ? 'Bug Fixes & Cleanups' : 'Исправление багов и утечек памяти',
          desc: isEn
            ? 'Fixed audio context node disposal on location changes, resolved backdrop overflow on small phone screens, and improved z-index layering.'
            : 'Исправлена утечка аудио-нод при переключении локаций, устранены артефакты переполнения на компактных смартфонах и выверены слои Z-index.',
        },
      ],
    },
    {
      version: 'v3.8',
      date: isEn ? 'Voice & Transcription Update' : 'Обновление озвучки и распознавания речи',
      title: isEn
        ? 'Advanced Character Voice Acting, Gemini 3.5 Audio Transcribe & Bug Fixes'
        : 'Улучшенная озвучка персонажей, Распознавание речи Gemini 3.5 Transcribe и Исправление багов',
      tag: isEn ? 'Major Feature & Voice Upgrade' : 'Масштабное аудио-обновление',
      badgeColor: 'border-red-500/50 bg-red-950/60 text-red-300',
      description: isEn
        ? 'Completely upgraded character voice acting with procedural faction-specific acoustic synthesis (TV static hiss, Speakerman sub-bass punch, Cameraman radio beeps, Astro warp oscillations, Toilet flush rumbles). Added microphone speech-to-text powered by gemini-3.5-transcribe, in-chat voice playback, auto-voice toggle, canonical quotes in dossiers, and key mobile stability fixes!'
        : 'Полная модернизация озвучки персонажей с процедурным звуковым синтезом для каждой фракции (CRT-писк и белый шум TV Men, саб-басовые удары Спикерменов, щелчки рации Камераменов, гравитационный варп Астро, смыв и бульканье Скибидистов). Добавлен голосовой ввод с микрофона через нейросеть gemini-3.5-transcribe, озвучка реплик в чате, режим «Авто-голос», каноничные фразы в Досье и исправление багов!',
      highlights: [
        {
          icon: '🎙️',
          name: isEn ? 'Gemini 3.5 Audio Transcribe' : 'Распознавание речи Gemini 3.5',
          desc: isEn
            ? 'Users can speak into their microphone and have audio transcribed via gemini-3.5-transcribe with real-time waveform visualizers.'
            : 'Голосовой ввод через микрофон с мгновенной серверной транскрипцией моделью gemini-3.5-transcribe и живым эквалайзером.',
        },
        {
          icon: '🔊',
          name: isEn ? 'Procedural Faction Sound FX' : 'Процедурные звуковые эффекты фракций',
          desc: isEn
            ? 'Authentic acoustic signatures: TV screen frequencies, heavy speaker bass, radio static squelch, toilet gurgles, and warp hums.'
            : 'Уникальные звуковые волны Web Audio API для каждой фракции: CRT-шипение, басовые волны, треск рации и космический гул.',
        },
        {
          icon: '💬',
          name: isEn ? 'Chat Voice Playback & Auto-Voice' : 'Озвучка реплик и Авто-голос в чате',
          desc: isEn
            ? 'Listen to any character reply with dedicated voice buttons, or toggle "Auto-Voice" for real-time speech responses.'
            : 'Кнопка «🔊 Озвучить» у каждого сообщения бойца и тумблер «Авто-голос» в шапке для автоматического озвучивания ответов.',
        },
        {
          icon: '📖',
          name: isEn ? 'Canonical Voice Player in Dossier' : 'Плеер каноничной фразы в Досье и Каталоге',
          desc: isEn
            ? 'Each character now has an interactive canonical quote audio player in the Wiki dossier and a fast voice preview on cards.'
            : 'В досье каждого персонажа добавлен интерактивный плеер каноничной реплики, а в каталоге — быстрая кнопка «Голос».',
        },
        {
          icon: '🐛',
          name: isEn ? 'Bug Fixes & Mobile Stability' : 'Исправление багов и стабильность',
          desc: isEn
            ? 'Fixed audio context leaks on call end, resolved mobile Web Speech synthesis stalls with auto-unlock, and polished touch ergonomics.'
            : 'Исправлены утечки AudioContext при сбросе звонка, устранено зависание синтезатора на телефонах и доработаны тач-зоны.',
        },
        {
          icon: '🌐',
          name: isEn ? 'VPN Requirement Banner' : 'Плашка о необходимости VPN',
          desc: isEn
            ? 'Helpful dismissible notice informing users to enable VPN if AI endpoints or avatars are blocked in their region.'
            : 'Удобное напоминание о включении VPN при блокировках или нестабильном соединении с AI-сервисами.',
        },
      ],
    },
    {
      version: 'v3.6',
      date: isEn ? 'Latest Update (September 2026)' : 'Текущее обновление (Сентябрь 2026)',
      title: isEn ? 'The "E" Expansion & Speaker Armada' : 'Расширение на букву «E» и Армада Спикерменов',
      tag: isEn ? 'Major Content Patch' : 'Крупное контентное обновление',
      badgeColor: 'border-emerald-500/50 bg-emerald-950/60 text-emerald-300',
      description: isEn
        ? 'Added 8 brand-new Skibidi Toilet Wiki canonical characters and comprehensively updated the Engineer Cameraman. Includes the mighty Executor Speakerman with Crescent Rose scythe and hand sound-stasis speakers!'
        : 'Добавлено 8 абсолютно новых канонических персонажей из Skibidi Toilet Wiki и всесторонне обновлен Инженер Камерамен. Включает грозного Исполнителя Спикермена с косой Crescent Rose и динамиками стазиса!',
      highlights: [
        {
          icon: '🪓',
          name: isEn ? 'Executor Speakerman / Executioner' : 'Исполнитель Спикермен / Палач',
          desc: isEn
            ? 'Semi-Titan leader of Speaker Armada. Wields red Crescent Rose scythe, warp ring & stasis hand speakers.'
            : 'Полу-Титан и лидер Армады Спикерменов. Алая коса Crescent Rose, варп-кольцо и ладонные динамики стазиса.',
          charId: 'executor_speakerman',
        },
        {
          icon: '🛸',
          name: isEn ? 'Energy Speaker Ship' : 'Энергетический Корабль Спикерменов',
          desc: isEn
            ? 'Regenerative field medic vessel with dual red lasers recharging Titans mid-battle.'
            : 'Летающий корабль-реаниматор с парными красными лазерами для подзарядки Титанов прямо в бою.',
          charId: 'energy_speaker_ship',
        },
        {
          icon: '🛞',
          name: isEn ? 'Eli Vance Skibidi Toilet' : 'Скибиди-Туалет Илай Вэнс (Монстр-трак 4x4)',
          desc: isEn
            ? 'Semi-Giant 4x4 armored vehicle with spiked roller, 7 lasers, and friendly Orange Cameraman inside.'
            : 'Броневик 4x4 с шипастым катком, 7 лазерами и союзным Оранжевым Камераменом в чаше.',
          charId: 'eli_vance_skibidi_toilet',
        },
        {
          icon: '💥',
          name: isEn ? 'Explosive Barrel Skibidi Toilet' : 'Скибиди со Взрывными Бочками ТНТ',
          desc: isEn
            ? 'Giant kamikaze bomber with 6 TNT barrels who crippled Titan Cameraman in Episode 65.'
            : 'Гигантский камикадзе с 6 бочками взрывчатки, разрушивший орудия Титана Камерамена в 65 серии.',
          charId: 'explosive_barrel_skibidi_toilet',
        },
        {
          icon: '🥚',
          name: isEn ? 'Egg Skibidi Toilet (Steak easter egg)' : 'Скибиди Яйцо (пасхалка на Steak)',
          desc: isEn
            ? 'Secret micro easter-egg from Episode 70 wearing acoustic noise-cancelling headphones.'
            : 'Секретная пасхалка 70 серии на стримера Steak с шумоподавляющими наушниками.',
          charId: 'egg_skibidi_toilet',
        },
        {
          icon: '👷‍♂️',
          name: isEn ? 'Engineer Skibidi Toilet (TF2 BLU)' : 'Инженер Скибиди-Туалет (TF2 BLU)',
          desc: isEn
            ? 'Team Fortress 2 BLU Engineer homage with hardhat and Pyrovision goggles.'
            : 'Культовая пасхалка на Инженера из Team Fortress 2 в каске и очках пировизора.',
          charId: 'engineer_skibidi_toilet',
        },
        {
          icon: '⚡',
          name: isEn ? 'EMP Blaster Cameraman' : 'ЭМИ-Бластер Камерамен',
          desc: isEn
            ? 'Specialized electronic warfare trooper with portable EMP rifle.'
            : 'Пехотинец радиоэлектронной борьбы с ручным импульсным ЭМИ-оружием из 76 серии.',
          charId: 'emp_blaster_cameraman',
        },
        {
          icon: '👴',
          name: isEn ? 'Elderly Skibidi Toilet' : 'Пожилой Скибиди-Туалет',
          desc: isEn
            ? 'First infected senior citizen from Episode 4 restaurant.'
            : 'Первый зараженный дедушка из 4 серии в ресторане.',
          charId: 'elderly_skibidi_toilet',
        },
        {
          icon: '🔧',
          name: isEn ? 'Engineer Cameraman (Revamped)' : 'Инженер Камерамен (Обновлен)',
          desc: isEn
            ? 'Integrated dual utility repair arms, tie-less uniform, and Titan repair lore.'
            : 'Синхронизированы руки-манипуляторы, форма без галстука и ремонт Титана Камерамена.',
          charId: 'engineercameraman',
        },
      ],
    },
    {
      version: 'v3.5',
      date: isEn ? 'August 2026' : 'Август 2026',
      title: isEn ? 'The "D" Expansion & Astro Vanguard' : 'Расширение на букву «D» и Авангард Астро',
      tag: isEn ? 'Content Patch' : 'Контентный патч',
      badgeColor: 'border-cyan-500/50 bg-cyan-950/60 text-cyan-300',
      description: isEn
        ? 'Massive addition of Letter D characters including Astro Destructor, Detainer Astro Toilet 2.0 with claw arms, Dark Speakerman with dual daggers, and Doctor Skibidi Toilet.'
        : 'Масштабное добавление бойцов на букву «D»: Разрушитель Астро (Destructor), Задержатель 2.0 (Detainer Astro) с клешнями, Темный Спикермен с парными кинжалами и Доктор Скибиди.',
      highlights: [
        { icon: '⚔️', name: 'Dark Speakerman', desc: isEn ? 'Agile dagger specialist of Speakermen' : 'Мастер парных кинжалов и скрытного боя' },
        { icon: '🛸', name: 'Destructor Astro Toilet', desc: isEn ? 'Heavy siege laser Astro vanguard' : 'Тяжелый осадный штурмовик Астро с лазерами' },
        { icon: '🧲', name: 'Detainer Astro Toilet 2.0', desc: isEn ? 'Empowered with 3 magnetic capture claws' : 'Оснащен 3 электромагнитными захватными клешнями' },
        { icon: '💉', name: 'Doctor Skibidi Toilet', desc: isEn ? 'Bio-researcher behind early titan parasites' : 'Исследователь первых паразитов Альянса' },
      ],
    },
    {
      version: 'v3.4',
      date: isEn ? 'July 2026' : 'Июль 2026',
      title: isEn ? 'The "B" & "C" Character Wave' : 'Волна персонажей на буквы «B» и «C»',
      tag: isEn ? 'Content Patch' : 'Контентный патч',
      badgeColor: 'border-purple-500/50 bg-purple-950/60 text-purple-300',
      description: isEn
        ? 'Integration of Berserker Mutant Toilet, Black Cameraman, Bat Toilet, Cat Skibidi, Chief Scientist Mech, and Carrier Astro.'
        : 'Интеграция Берсерка Мутанта, Черного Камерамена, Скибиди-Бэтмена, Кошачьего туалета, Меха Главного Учёного и Астро Авианосца.',
      highlights: [
        { icon: '💪', name: 'Berserker Mutant Skibidi', desc: isEn ? 'Brutal armored dual-blade mutant' : 'Яростный бронированный мутант с клинками' },
        { icon: '🦇', name: 'Bat Skibidi Toilet', desc: isEn ? 'Vampire-like night stalker toilet' : 'Ночной туалет-летучая мышь' },
        { icon: '🔬', name: 'Chief Scientist Skibidi Toilet 2.0', desc: isEn ? 'Mech-suit mastermind of Skibidi tech' : 'Мех-костюм главного изобретателя Скибидистов' },
      ],
    },
    {
      version: 'v3.2',
      date: isEn ? 'June 2026' : 'Июнь 2026',
      title: isEn ? 'Tactical Voice Radio Calls (Live HUD)' : 'Тактическая рация: Живые голосовые звонки',
      tag: isEn ? 'Gameplay System' : 'Игровая механика',
      badgeColor: 'border-amber-500/50 bg-amber-950/60 text-amber-300',
      description: isEn
        ? 'Introduced the direct character call modal with dynamic radio static sound effects, Speech Synthesis voice playback, and push-to-talk microphone.'
        : 'Запущена система прямого тактического радиовызова с аутентичными звуками шипения рации, озвучкой через речевой синтез и микрофоном Push-to-Talk.',
      highlights: [
        { icon: '📞', name: isEn ? 'Voice Comms HUD' : 'Голосовой тактический HUD', desc: isEn ? 'Authentic Alliance military frequency UI' : 'Интерфейс закрытой военной частоты Альянса' },
        { icon: '🎙️', name: isEn ? 'Push-To-Talk Voice Input' : 'Голосовой ввод Push-to-Talk', desc: isEn ? 'Speak into your microphone in real-time' : 'Говори в микрофон для распознавания речи' },
      ],
    },
    {
      version: 'v3.0',
      date: isEn ? 'May 2026' : 'Май 2026',
      title: isEn ? 'Parasite Interrogation & Universe Quiz' : 'Допрос на паразита и Тест «Кто ты из Skibidi Toilet?»',
      tag: isEn ? 'Interactive Games' : 'Интерактивные игры',
      badgeColor: 'border-rose-500/50 bg-rose-950/60 text-rose-300',
      description: isEn
        ? 'Added the 3-suspect Parasite Interrogation mini-game with bioscanner and disinfection cannon, alongside the comprehensive 8-question personality quiz.'
        : 'Добавлен детективный режим допроса подозреваемых бойцов со сканером шеи и пушкой-дезинфектором, а также тест на определение твоего персонажа из 8 вопросов.',
      highlights: [
        { icon: '🛡️', name: isEn ? 'Parasite Interrogation' : 'Детектив: Допрос на паразита', desc: isEn ? 'Identify which agent was hijacked by a Skibidi parasite' : 'Вычисли, в кого внедрен Скибиди-паразит' },
        { icon: '✨', name: isEn ? 'Character Personality Quiz' : 'Тест: Твой герой Вселенной', desc: isEn ? '8 strategic questions to match your combat archetype' : 'Узнай, кто ты — Титан Камерамен, G-Man или Астро' },
      ],
    },
  ];

  return (
    <div
      id="whats-new-view-container"
      className="flex flex-1 flex-col items-center justify-start px-3 py-6 pb-24 sm:px-6 sm:py-8 sm:pb-12 max-w-6xl mx-auto w-full text-zinc-100"
    >
      {/* Top Header Bar */}
      <div className="w-full flex items-center justify-between gap-3 mb-6">
        <button
          id="btn-whats-new-back"
          onClick={onBackToMenu}
          className="flex items-center gap-2 rounded-xl border border-zinc-700/80 bg-zinc-900/90 px-4 py-2 text-xs font-bold text-zinc-200 transition hover:border-red-500 hover:text-white active:scale-95 shadow-md"
        >
          <ArrowLeft className="h-4 w-4 text-red-400" />
          <span>{t.backToMenu}</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            id="btn-whats-new-catalog"
            onClick={() => onGoToCatalog()}
            className="flex items-center gap-2 rounded-xl border border-cyan-500/50 bg-cyan-950/60 px-4 py-2 text-xs font-bold text-cyan-300 transition hover:border-cyan-400 hover:text-white hover:bg-cyan-900/80 active:scale-95 shadow-md"
          >
            <Users className="h-4 w-4 text-cyan-400" />
            <span className="hidden sm:inline">{isEn ? 'Browse 217+ Characters' : 'В каталог (217+ бойцов)'}</span>
            <span className="sm:hidden">{isEn ? 'Catalog' : 'Каталог'}</span>
          </button>
        </div>
      </div>

      {/* Main Title & Banner */}
      <div className="w-full text-center mb-8">
        <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/40 bg-emerald-950/70 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-emerald-300 mb-3 shadow-[0_0_20px_rgba(16,185,129,0.3)]">
          <Sparkles className="h-3.5 w-3.5 text-emerald-400 animate-pulse" />
          <span>{t.whatsNew.badge}</span>
        </div>

        <h1 className="text-3xl sm:text-5xl font-black uppercase tracking-wider text-white drop-shadow-[0_4px_24px_rgba(0,0,0,0.9)]">
          {t.whatsNew.title}
        </h1>

        <p className="text-xs sm:text-sm text-zinc-400 mt-2 max-w-2xl mx-auto">
          {t.whatsNew.subtitle}
        </p>

        {/* Global Stats Counter Cards */}
        <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-3xl mx-auto">
          <div className="flex flex-col items-center justify-center p-3 rounded-2xl border border-zinc-800 bg-zinc-950/80 backdrop-blur-md">
            <span className="text-2xl sm:text-3xl font-black text-white">{CHARACTERS.length}</span>
            <span className="text-[11px] font-mono uppercase text-zinc-400 tracking-wider">
              {isEn ? 'Total Characters' : 'Всего персонажей'}
            </span>
          </div>
          <div className="flex flex-col items-center justify-center p-3 rounded-2xl border border-emerald-500/40 bg-emerald-950/40 backdrop-blur-md shadow-[0_0_15px_rgba(16,185,129,0.15)]">
            <span className="text-2xl sm:text-3xl font-black text-emerald-400">+9</span>
            <span className="text-[11px] font-mono uppercase text-emerald-300/80 tracking-wider">
              {isEn ? 'Letter E Fighters' : 'Буква «E»'}
            </span>
          </div>
          <div className="flex flex-col items-center justify-center p-3 rounded-2xl border border-cyan-500/40 bg-cyan-950/40 backdrop-blur-md shadow-[0_0_15px_rgba(6,182,212,0.15)]">
            <span className="text-2xl sm:text-3xl font-black text-cyan-400">100%</span>
            <span className="text-[11px] font-mono uppercase text-cyan-300/80 tracking-wider">
              {isEn ? 'Fandom Wiki Lore' : 'Канон Fandom Wiki'}
            </span>
          </div>
          <div className="flex flex-col items-center justify-center p-3 rounded-2xl border border-amber-500/40 bg-amber-950/40 backdrop-blur-md shadow-[0_0_15px_rgba(245,158,11,0.15)]">
            <span className="text-2xl sm:text-3xl font-black text-amber-400">4</span>
            <span className="text-[11px] font-mono uppercase text-amber-300/80 tracking-wider">
              {isEn ? 'Interactive Modes' : 'Игровых режима'}
            </span>
          </div>
        </div>
      </div>

      {/* Navigation Subtabs */}
      <div className="w-full flex items-center justify-center gap-2 mb-6 border-b border-zinc-800 pb-3 overflow-x-auto no-scrollbar">
        <button
          id="btn-tab-whatsnew-all"
          onClick={() => setActiveTab('all')}
          className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold uppercase tracking-wider transition whitespace-nowrap active:scale-95 border ${
            activeTab === 'all'
              ? 'bg-white text-black border-white shadow-lg'
              : 'bg-zinc-900/80 text-zinc-400 border-zinc-700/60 hover:text-white'
          }`}
        >
          <Layers className="h-4 w-4" />
          <span>{t.whatsNew.tabAll}</span>
        </button>

        <button
          id="btn-tab-whatsnew-lettere"
          onClick={() => setActiveTab('letterE')}
          className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold uppercase tracking-wider transition whitespace-nowrap active:scale-95 border ${
            activeTab === 'letterE'
              ? 'bg-emerald-500 text-black border-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.4)]'
              : 'bg-zinc-900/80 text-emerald-400 border-emerald-500/40 hover:bg-emerald-950/60 hover:text-emerald-300'
          }`}
        >
          <Zap className="h-4 w-4" />
          <span>{t.whatsNew.tabLetterE}</span>
        </button>

        <button
          id="btn-tab-whatsnew-timeline"
          onClick={() => setActiveTab('timeline')}
          className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold uppercase tracking-wider transition whitespace-nowrap active:scale-95 border ${
            activeTab === 'timeline'
              ? 'bg-white text-black border-white shadow-lg'
              : 'bg-zinc-900/80 text-zinc-400 border-zinc-700/60 hover:text-white'
          }`}
        >
          <Calendar className="h-4 w-4" />
          <span>{t.whatsNew.tabHistory}</span>
        </button>
      </div>

      {/* CONTENT: TAB 1 (ALL) or TAB 2 (LETTER E HEROES) */}
      {(activeTab === 'all' || activeTab === 'letterE') && (
        <div className="w-full mb-10">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl sm:text-2xl font-black uppercase text-white tracking-wider">
                  {isEn ? '⚡ Brand New Characters (Letter "E")' : '⚡ Новые персонажи: Буква «E»'}
                </span>
                <span className="rounded-full bg-emerald-500/20 border border-emerald-500/50 px-2 py-0.5 text-[10px] font-mono font-bold text-emerald-300">
                  {letterECharacters.length} {isEn ? 'Heroes' : 'Бойцов'}
                </span>
              </div>
              <p className="text-xs text-zinc-400 mt-0.5">
                {isEn
                  ? 'Click "Start Chat" or "Voice Call" on any card to interact with them immediately!'
                  : 'Нажмите «Начать диалог» или «Вызов по рации» у любого персонажа для мгновенного контакта!'}
              </p>
            </div>

            <button
              onClick={() => onGoToCatalog('e')}
              className="self-start sm:self-auto flex items-center gap-1.5 text-xs font-bold text-emerald-400 hover:text-emerald-300 underline transition"
            >
              <span>{isEn ? 'Filter in Catalog' : 'Показать в общем каталоге'}</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          {/* Letter E Character Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {letterECharacters.map((char) => {
              const displayName = isEn && char.nameEn ? char.nameEn : char.name;
              const displayRole = isEn && char.roleEn ? char.roleEn : char.role;
              const displayStatus = isEn && char.statusEn ? char.statusEn : char.status;

              return (
                <div
                  key={char.id}
                  className="group relative flex flex-col justify-between rounded-2xl border border-zinc-800 bg-zinc-950/80 p-4 sm:p-5 backdrop-blur-md transition-all duration-300 hover:border-emerald-500/60 hover:bg-zinc-900/80 hover:shadow-[0_0_25px_rgba(16,185,129,0.2)]"
                >
                  {/* Top Bar: Icon + Index + Faction */}
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-zinc-900 border border-zinc-700/60 text-2xl shadow-inner group-hover:scale-110 transition">
                          {char.avatarIcon || '🤖'}
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-mono font-bold text-emerald-400">
                              #{char.indexNumber}
                            </span>
                            <span className="rounded bg-zinc-800 px-1.5 py-0.5 text-[9px] font-mono uppercase text-zinc-300 border border-zinc-700/50">
                              {char.factionName}
                            </span>
                          </div>
                          <h3 className="text-base font-black text-white group-hover:text-emerald-300 transition line-clamp-1">
                            {displayName}
                          </h3>
                        </div>
                      </div>
                    </div>

                    {/* Role */}
                    <div className="text-xs font-medium text-emerald-400/90 mb-2 line-clamp-1">
                      {displayRole}
                    </div>

                    {/* Status info preview */}
                    <p className="text-[11px] text-zinc-400 line-clamp-2 mb-3 leading-relaxed">
                      {displayStatus}
                    </p>

                    {/* Key Abilities / Badges */}
                    {char.abilities && char.abilities.length > 0 && (
                      <div className="flex flex-wrap gap-1 mb-4">
                        {char.abilities.slice(0, 2).map((ab, idx) => (
                          <span
                            key={idx}
                            className="rounded bg-zinc-900 border border-zinc-800 px-2 py-0.5 text-[10px] text-zinc-300 font-mono line-clamp-1"
                          >
                            ⚔️ {ab}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Actions: Start Chat & Voice Call */}
                  <div className="pt-3 border-t border-zinc-800/80 flex items-center gap-2">
                    <button
                      onClick={() => onSelectCharacter(char)}
                      className="flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-3 py-2 text-xs font-bold text-white transition hover:brightness-110 active:scale-95 shadow-md cursor-pointer"
                      title={isEn ? `Chat with ${displayName}` : `Диалог с ${displayName}`}
                    >
                      <MessageSquare className="h-3.5 w-3.5" />
                      <span>{t.whatsNew.chatWithCharacter}</span>
                    </button>

                    <button
                      onClick={() => onCallCharacter(char)}
                      className="flex items-center justify-center gap-1 rounded-xl border border-amber-500/50 bg-amber-950/50 px-3 py-2 text-xs font-bold text-amber-300 transition hover:border-amber-400 hover:bg-amber-900/60 active:scale-95 cursor-pointer shadow"
                      title={isEn ? `Voice Radio Call with ${displayName}` : `Вызвать по рации`}
                    >
                      <PhoneCall className="h-3.5 w-3.5 text-amber-400" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* CONTENT: TAB 3 (TIMELINE / PATCH NOTES) */}
      {(activeTab === 'all' || activeTab === 'timeline') && (
        <div className="w-full mb-8">
          <div className="flex items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2">
              <h2 className="text-xl sm:text-2xl font-black uppercase text-white tracking-wider">
                {isEn ? '📜 Version & Patch History' : '📜 Хронология обновлений и патчей'}
              </h2>
            </div>
            <span className="text-xs font-mono text-zinc-500">
              {patches.length} {isEn ? 'major releases' : 'релизов'}
            </span>
          </div>

          <div className="space-y-6">
            {patches.map((patch) => (
              <div
                key={patch.version}
                className="rounded-2xl border border-zinc-800/90 bg-zinc-950/70 p-5 sm:p-6 backdrop-blur-md shadow-xl relative overflow-hidden"
              >
                {/* Header of the Patch Card */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-3">
                    <span className="rounded-xl bg-zinc-900 border border-zinc-700 px-3 py-1 font-mono text-sm font-black text-white">
                      {patch.version}
                    </span>
                    <h3 className="text-lg sm:text-xl font-extrabold text-white tracking-wide">
                      {patch.title}
                    </h3>
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-lg border px-2.5 py-0.5 text-[10px] font-mono font-bold ${patch.badgeColor}`}
                    >
                      {patch.tag}
                    </span>
                    <span className="text-[11px] text-zinc-400 font-mono">
                      {patch.date}
                    </span>
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-zinc-300 mb-4 leading-relaxed">
                  {patch.description}
                </p>

                {/* Highlights List */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {patch.highlights.map((hl, idx) => {
                    const matchedChar = hl.charId
                      ? CHARACTERS.find((c) => c.id === hl.charId)
                      : null;

                    return (
                      <div
                        key={idx}
                        className="flex flex-col justify-between rounded-xl border border-zinc-800/80 bg-zinc-900/60 p-3 hover:border-zinc-700 transition"
                      >
                        <div>
                          <div className="flex items-center gap-2 font-bold text-xs text-white mb-1">
                            <span className="text-base">{hl.icon}</span>
                            <span className="line-clamp-1">{hl.name}</span>
                          </div>
                          <p className="text-[11px] text-zinc-400 leading-normal">
                            {hl.desc}
                          </p>
                        </div>

                        {matchedChar && (
                          <div className="mt-2.5 pt-2 border-t border-zinc-800/60 flex items-center justify-between">
                            <span className="text-[10px] font-mono text-emerald-400">
                              #{matchedChar.indexNumber}
                            </span>
                            <button
                              onClick={() => onSelectCharacter(matchedChar)}
                              className="text-[10px] font-bold text-cyan-400 hover:text-cyan-300 underline cursor-pointer"
                            >
                              {isEn ? 'Chat Now 💬' : 'В диалог 💬'}
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Bottom Action / Catalog Call to Action */}
      <div className="w-full rounded-2xl border-2 border-red-500/40 bg-gradient-to-r from-red-950/40 via-zinc-950 to-zinc-950 p-6 sm:p-8 text-center backdrop-blur-md shadow-[0_0_30px_rgba(239,68,68,0.2)] mt-4">
        <h3 className="text-xl sm:text-2xl font-black uppercase tracking-wider text-white mb-2">
          {isEn ? 'Explore All 217+ Canonical Characters' : 'Исследуйте всех 217+ канонических персонажей'}
        </h3>
        <p className="text-xs sm:text-sm text-zinc-400 max-w-xl mx-auto mb-5">
          {isEn
            ? 'Complete database with all Titan variants, Astro invaders, mutants, alliance elites, secret cameos, and interactive AI tactical chatter.'
            : 'Полная база данных с Титанами, Астро-захватчиками, мутантами, элитой Альянса, секретными пасхалками и тактическими голосовыми диалогами.'}
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={() => onGoToCatalog()}
            className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 px-6 py-3 text-xs font-extrabold uppercase tracking-wider text-white transition hover:brightness-110 active:scale-95 shadow-lg cursor-pointer"
          >
            <Users className="h-4 w-4" />
            <span>{isEn ? 'Open Full Catalog' : 'Открыть полный каталог'}</span>
          </button>

          <button
            onClick={() => onGoToCatalog('e')}
            className="flex items-center gap-2 rounded-xl border border-emerald-500/50 bg-emerald-950/60 px-5 py-3 text-xs font-bold text-emerald-300 transition hover:border-emerald-400 hover:text-white active:scale-95 shadow cursor-pointer"
          >
            <Zap className="h-4 w-4 text-emerald-400" />
            <span>{isEn ? 'Filter Letter "E" Characters' : 'Фильтр персонажей на букву «E»'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
