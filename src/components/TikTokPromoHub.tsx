import React, { useState, useEffect, useRef } from 'react';
import {
  ArrowLeft,
  Copy,
  Check,
  Play,
  Square,
  Sparkles,
  Share2,
  Video,
  Flame,
  Smartphone,
  Hash,
  Volume2,
  Tv,
  PhoneCall,
  Radio,
  ExternalLink,
  MessageSquare,
  Download,
  Eye,
  Languages,
} from 'lucide-react';
import { CHARACTERS } from '../data/characters';
import { CharacterInfo } from '../types';
import { useLanguage } from '../context/LanguageContext';

interface ScriptTemplate {
  id: string;
  titleRu: string;
  titleEn: string;
  hookRu: string;
  hookEn: string;
  characterId: string;
  duration: string;
  soundRu: string;
  soundEn: string;
  scriptLinesRu: Array<{ time: string; text: string; visual: string; type: 'hook' | 'action' | 'ai' | 'cta' }>;
  scriptLinesEn: Array<{ time: string; text: string; visual: string; type: 'hook' | 'action' | 'ai' | 'cta' }>;
  captionRu: string;
  captionEn: string;
  tagsRu: string[];
  tagsEn: string[];
}

const VIRAL_SCRIPTS: ScriptTemplate[] = [
  {
    id: 'script-watchman',
    titleRu: 'Звонок Стражу Погибели в 3 часа ночи (ИИ Титан ТВ-Мен)',
    titleEn: 'Calling Watchman of Doom at 3 AM (AI Corrupted Titan)',
    characterId: 'watchman_of_doom',
    duration: '28s',
    soundRu: 'Skibidi Phonk - Slowed Reverb',
    soundEn: 'Dark Sci-Fi Phonk Remix',
    hookRu: 'НИКОГДА не звони Зараженному Титану ТВ-Мену в 3:00 ночи... Смотри что он ответил!',
    hookEn: 'NEVER call the Corrupted Titan TV Man at 3 AM... Watch what he said!',
    scriptLinesRu: [
      { time: '0:00 - 0:03', text: 'Я нашел секретную базу вызова персонажей Скибиди... и решил позвонить Стражу Погибели в 3 часа ночи.', visual: 'Камера наводится на экран с кнопкой вызова Стража Погибели', type: 'hook' },
      { time: '0:04 - 0:08', text: '*Гудки... треск темного дыма* Он поднял трубку?!', visual: 'Экраны покрываются оранжевыми помехами и черным дымом', type: 'action' },
      { time: '0:09 - 0:20', text: '«ПРОСТИТЕ МЕНЯ... Я СТАЛ ВАШЕЙ ПОГИБЕЛЬЮ! Вам не сбежать от Астро флота!» — Его голос просто жуткий!', visual: 'Вспышка алого визора, шкала звуковых волн пульсирует на экране', type: 'ai' },
      { time: '0:21 - 0:28', text: 'В приложении есть ВСЕ 125+ персонажей саги! Ссылка в описании / шапке профиля!', visual: 'Показывается каталог персонажей и ссылка в профиле', type: 'cta' },
    ],
    scriptLinesEn: [
      { time: '0:00 - 0:03', text: 'I found a secret live comms database for Skibidi Toilet... and called Watchman of Doom at 3 AM.', visual: 'Close up on phone hitting the Tactical Call button', type: 'hook' },
      { time: '0:04 - 0:08', text: '*Ringing... dark smoke glitch* Did he actually pick up?!', visual: 'Orange glitch static and black smoke particles appear', type: 'action' },
      { time: '0:09 - 0:20', text: '"FORGIVE ME... I BECAME YOUR DOOM! You cannot escape the Astro fleet!" — His voice is horrifying!', visual: 'Voice waveform pulses red as Doomblade slashes', type: 'ai' },
      { time: '0:21 - 0:28', text: 'All 125+ characters from DaFuq!?Boom! are inside! Check link in bio to test it yourself!', visual: 'Quick scroll through full database and bio pointer', type: 'cta' },
    ],
    captionRu: 'Я позвонил Стражу Погибели (Watchman of Doom) в новом приложении... Ответ пугает до мурашек 😱 Попробуй сам по ссылке в шапке!',
    captionEn: 'I called the corrupted Titan TV Man (Watchman of Doom) on this app... His response gave me chills 💀 Link in bio to test!',
    tagsRu: ['#skibiditoilet', '#watchmanofdoom', '#титантвмен', '#skibidi77', '#скибидитуалет', '#fandomwiki', '#нейросеть'],
    tagsEn: ['#skibiditoilet', '#watchmanofdoom', '#titantvman', '#skibidi77', '#skibiditoilet78', '#astrotoilet', '#fandomwiki'],
  },
  {
    id: 'script-assailant',
    titleRu: 'Оверсир Астро утверждает, что он НАСТОЯЩИЙ Командующий!',
    titleEn: 'Astro Assailant claims HE is the TRUE Commander!',
    characterId: 'assailant_astro_toilet',
    duration: '25s',
    soundRu: 'Astro War Horns / Phonk Beat',
    soundEn: 'Mass Effect Theme / Aggressive Phonk',
    hookRu: 'Спросил у Астро Нападающего, кто командует вторжением... Он буквально взбесился!',
    hookEn: 'Asked Astro Assailant who is in charge of the invasion... He went CRAZY!',
    scriptLinesRu: [
      { time: '0:00 - 0:03', text: 'Все думали, что G-Туалет всё ещё лидер... Давайте спросим Оверсира Астро прямо сейчас.', visual: 'Открываем тактический вызов Assailant Astro Toilet', type: 'hook' },
      { time: '0:04 - 0:08', text: '«Эй, Оверсир, разве G-Ман не твой командир?»', visual: 'Говорим фразу в микрофон с голосовой шкалой', type: 'action' },
      { time: '0:09 - 0:18', text: '«COMMANDER?! I AM. YOUR. COMMANDER! Прятаться бесполезно, ионный бластер сотрет вас в пыль!»', visual: 'Алое ядро на шлеме вспыхивает, кольцо варпа раскручивается', type: 'ai' },
      { time: '0:19 - 0:25', text: 'Канон Fandom Wiki 100%! Заходи в приложение и пообщайся с любым туалетом или титаном!', visual: 'Плавный зум на список персонажей с фильтром Астро', type: 'cta' },
    ],
    scriptLinesEn: [
      { time: '0:00 - 0:03', text: 'Everyone thought G-Man was still the boss... Let\'s call Astro Assailant directly.', visual: 'Hitting call on Assailant Astro with 5-striped helmet', type: 'hook' },
      { time: '0:04 - 0:08', text: '"Hey Overseer, isn\'t G-Toilet your commander?"', visual: 'Speaking into phone mic with live wave animation', type: 'action' },
      { time: '0:09 - 0:18', text: '"COMMANDER?! I AM. YOUR. COMMANDER! Your next failure will be your last!" — Bro literally threatened me!', visual: 'Red visor drops and ion rifle sound explodes', type: 'ai' },
      { time: '0:19 - 0:25', text: 'All 125+ canon characters from the Wiki are live! Link in bio!', visual: 'Character grid showcase with CTA banner', type: 'cta' },
    ],
    captionRu: 'Астро Оверсир ответил на вопрос про G-Мана! Каноничный голос и цитаты из 25 сезона 🤯 Ссылка в шапке!',
    captionEn: 'Astro Overseer snapped when I asked about G-Toilet! Canon Season 25 lines 🔥 Link in bio!',
    tagsRu: ['#skibiditoilet', '#assailantastro', '#astrotoilet', '#skibidi76', '#skibidi77', '#gman', '#титан'],
    tagsEn: ['#skibiditoilet', '#assailantastro', '#astrocommander', '#skibidi77', '#skibidi78', '#dafuqboom', '#viral'],
  },
  {
    id: 'script-fantano',
    titleRu: 'Секретная пасхалка 77 серии: Энтони Фантано Туалет!',
    titleEn: 'Secret 77 Easter Egg: Anthony Fantano Skibidi Toilet!',
    characterId: 'anthony_fantano_skibidi_toilet',
    duration: '22s',
    soundRu: 'TheNeedleDrop Intro / Meme Sound',
    soundEn: 'Anthony Fantano meme / Skibidi Remix',
    hookRu: 'Ты на 100% пропустил ЭТОГО персонажа в 77 серии Скибиди Туалетов...',
    hookEn: 'You 100% MISSED this easter egg character in Skibidi Toilet 77...',
    scriptLinesRu: [
      { time: '0:00 - 0:03', text: 'Знали ли вы, что в 77 серии DaFuq!?Boom! добавил популярного ютубера?', visual: 'Скриншот взрыва в 77 серии с обведенным кружком туалетом', type: 'hook' },
      { time: '0:04 - 0:09', text: 'Это Anthony Fantano Skibidi Toilet в желтой рубашке в клетку и с ретро-колонками!', visual: 'Переключаемся на досье Энтони Фантано в приложении', type: 'action' },
      { time: '0:10 - 0:16', text: '«СКИБИДИ 10 ИЗ 10! Звуковые волны сотрут Астро Облитераторов в порошок!»', visual: 'Звуковая анимация ретро-динамиков и басов', type: 'ai' },
      { time: '0:17 - 0:22', text: 'В базе собраны ВСЕ пасхалки и редкие персонажи на все буквы алфавита! Ссылка в профиле!', visual: 'Показ алфавитного фильтра и кнопка перехода', type: 'cta' },
    ],
    scriptLinesEn: [
      { time: '0:00 - 0:03', text: 'Did you know DaFuq!?Boom! added a famous YouTuber into Episode 77?', visual: 'Frame from episode 77 showing yellow flannel toilet', type: 'hook' },
      { time: '0:04 - 0:09', text: 'It\'s literally Anthony Fantano from TheNeedleDrop as a dual-speaker Skibidi Toilet!', visual: 'Showing Anthony Fantano profile card in the app', type: 'action' },
      { time: '0:10 - 0:16', text: '"SKIBIDI 10 OUT OF 10! This soundwave will shatter Astro Obliterators to dust!"', visual: 'Retro speakers pulsing with colorful basswaves', type: 'ai' },
      { time: '0:17 - 0:22', text: 'Every single hidden and meme toilet is cataloged here! Link in bio!', visual: 'Scrolling through complete Wiki character roster', type: 'cta' },
    ],
    captionRu: 'Самая безумная пасхалка 77 серии DaFuq!?Boom! — Энтони Фантано Скибиди 🤯 Проверь всех секретных героев по ссылке в описании!',
    captionEn: 'The craziest easter egg in Skibidi Toilet 77: Anthony Fantano Toilet 😱 Full character list in bio link!',
    tagsRu: ['#skibiditoilet', '#anthonyfantano', '#theneedledrop', '#skibidi77', '#пасхалки', '#дафакбум'],
    tagsEn: ['#skibiditoilet', '#anthonyfantano', '#theneedledrop', '#skibidi77', '#easteregg', '#dafuqboom'],
  },
  {
    id: 'script-lucky',
    titleRu: 'Счастливчик Камерамен рассказывает, как выжил в вакуумном писсуаре',
    titleEn: 'Lucky Cameraman reveals how he survived the Vacuum Urinal',
    characterId: 'lucky_cameraman',
    duration: '26s',
    soundRu: 'Cameramen Theme / Suspense',
    soundEn: 'Cameramen marching theme / Cinematic',
    hookRu: 'Спросил у Счастливчика Камерамена из спин-оффа Emergence секрет его бессмертия...',
    hookEn: 'Asked Lucky Cameraman from Emergence how he NEVER dies...',
    scriptLinesRu: [
      { time: '0:00 - 0:03', text: 'Этот агент выжил после огнемёта, падения с крыши и вакуумного писсуара...', visual: 'Фото Lucky Cameraman в синем пальто и коралловой рубашке', type: 'hook' },
      { time: '0:04 - 0:08', text: '«Счастливчик, как ты вообще выжил во всех этих сериях?»', visual: 'Нажимаем голосовой вызов', type: 'action' },
      { time: '0:09 - 0:19', text: '«Чистая удача, друг! Секретный Агент присматривает за нами, а мой вантуз всегда наготове!»', visual: 'Камерамен салютует пальцем вверх 👍, зеленый квантовый дым', type: 'ai' },
      { time: '0:20 - 0:26', text: 'Узнай полную историю любого агента Альянса прямо сейчас! Ссылка в описании!', visual: 'Показ раздела серий и каталога', type: 'cta' },
    ],
    scriptLinesEn: [
      { time: '0:00 - 0:03', text: 'This agent survived a flamethrower, falling from a roof, and a vacuum urinal...', visual: 'Portrait of Lucky Cameraman in blue coat & coral shirt', type: 'hook' },
      { time: '0:04 - 0:08', text: '"Lucky, how are you still alive after all those battles?"', visual: 'Starting live tactical radio call', type: 'action' },
      { time: '0:09 - 0:19', text: '"Pure luck, agent! The Secret Agent watches over us, and my plunger never misses!"', visual: 'Thumbs up gesture 👍 with green emerald sparkles', type: 'ai' },
      { time: '0:20 - 0:26', text: 'Chat with all Alliance veterans in this app! Link in bio!', visual: 'App showcase with fast responsive UI', type: 'cta' },
    ],
    captionRu: 'Счастливчик Камерамен раскрыл тайну своего выживания! Проверь всех героев Emergence и официальной саги по ссылке в профиле!',
    captionEn: 'Lucky Cameraman explained his survival secrets! Check the full Emergence & Wiki database in bio!',
    tagsRu: ['#skibiditoilet', '#luckycameraman', '#emergence', '#камерамен', '#секретныйагент', '#dafuqboom'],
    tagsEn: ['#skibiditoilet', '#luckycameraman', '#emergence', '#cameraman', '#secretagent', '#dafuqboom'],
  },
];

interface TikTokPromoHubProps {
  onBack: () => void;
  onSelectCharacter?: (char: CharacterInfo) => void;
}

export const TikTokPromoHub: React.FC<TikTokPromoHubProps> = ({ onBack, onSelectCharacter }) => {
  const { language, toggleLanguage, t } = useLanguage();
  const [activeTab, setActiveTab] = useState<'scripts' | 'simulator' | 'seo'>('scripts');
  const [selectedScript, setSelectedScript] = useState<ScriptTemplate>(VIRAL_SCRIPTS[0]);
  const [copiedScriptId, setCopiedScriptId] = useState<string | null>(null);
  const [copiedTags, setCopiedTags] = useState<boolean>(false);

  // Simulator state
  const [simCharId, setSimCharId] = useState<string>('watchman_of_doom');
  const [isPlayingDemo, setIsPlayingDemo] = useState<boolean>(false);
  const [demoStep, setDemoStep] = useState<number>(0);
  const [showTikTokOverlay, setShowTikTokOverlay] = useState<boolean>(true);
  const [simLikes, setSimLikes] = useState<number>(142800);
  const [isLiked, setIsLiked] = useState<boolean>(false);

  const demoTimerRef = useRef<NodeJS.Timeout | null>(null);

  const activeChar = CHARACTERS.find((c) => c.id === simCharId) || CHARACTERS[0];

  const handleCopyScript = (script: ScriptTemplate) => {
    const lines = language === 'ru' ? script.scriptLinesRu : script.scriptLinesEn;
    const title = language === 'ru' ? script.titleRu : script.titleEn;
    const hook = language === 'ru' ? script.hookRu : script.hookEn;
    const caption = language === 'ru' ? script.captionRu : script.captionEn;
    const tags = language === 'ru' ? script.tagsRu : script.tagsEn;

    const fullText = `🎬 [TIKTOK / YOUTUBE SHORTS SCRIPT]: ${title}
⏱️ DURATION: ${script.duration}
🔥 VIRAL HOOK: "${hook}"

--- TIMELINE & ACTIONS ---
${lines.map((l) => `${l.time} | ${l.text}\n   [VISUAL]: ${l.visual}`).join('\n\n')}

📝 CAPTION / DESCRIPTION:
${caption}

🏷️ TAGS:
${tags.join(' ')}
`;

    navigator.clipboard.writeText(fullText);
    setCopiedScriptId(script.id);
    setTimeout(() => setCopiedScriptId(null), 2500);
  };

  const handleCopyTags = (tags: string[]) => {
    navigator.clipboard.writeText(tags.join(' '));
    setCopiedTags(true);
    setTimeout(() => setCopiedTags(false), 2500);
  };

  // Demo simulator player
  const startDemoPlayer = () => {
    setIsPlayingDemo(true);
    setDemoStep(0);
  };

  const stopDemoPlayer = () => {
    setIsPlayingDemo(false);
    setDemoStep(0);
    if (demoTimerRef.current) clearTimeout(demoTimerRef.current);
  };

  useEffect(() => {
    if (!isPlayingDemo) return;

    const stepsCount = 4;
    demoTimerRef.current = setTimeout(() => {
      setDemoStep((prev) => {
        if (prev + 1 >= stepsCount) {
          // loop or hold
          return 0;
        }
        return prev + 1;
      });
    }, 4500);

    return () => {
      if (demoTimerRef.current) clearTimeout(demoTimerRef.current);
    };
  }, [isPlayingDemo, demoStep]);

  const demoPhrases = language === 'ru' ? [
    { text: 'ВЫЗЫВАЕМ ПО СЕКРЕТНОМУ КАНАЛУ...', sub: 'Шифрование частоты Альянса' },
    { text: '*ГУДКИ... ЧАСТОТА НАЙДЕНА*', sub: 'Соединение установлено' },
    { text: `[${activeChar.name.toUpperCase()}]: "Связь стабильна! Мы сокрушим врагов!"`, sub: 'Аудио трансляция активна' },
    { text: '👉 ССЫЛКА В ШАПКЕ ПРОФИЛЯ! ПОПРОБУЙ САМ!', sub: 'База данных 125+ персонажей' },
  ] : [
    { text: 'DIALING VIA SECURE QUANTUM LINK...', sub: 'Encrypting Alliance frequency' },
    { text: '*RINGING... FREQUENCY LOCKED*', sub: 'Connection established' },
    { text: `[${activeChar.name.toUpperCase()}]: "Transmission live! No retreat!"`, sub: 'Real-time AI voice feed' },
    { text: '👉 LINK IN BIO! TRY IT YOURSELF FOR FREE!', sub: '125+ characters encyclopedia' },
  ];

  return (
    <div id="promo-hub-root" className="min-h-screen flex flex-col bg-zinc-950/95 text-white overflow-y-auto">
      {/* Header bar */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-red-500/30 bg-zinc-950/90 px-4 py-3 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <button
            id="btn-promo-back"
            onClick={onBack}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900 text-zinc-300 transition hover:border-red-500 hover:text-white"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <span className="flex h-2 w-2 rounded-full bg-red-500 animate-ping" />
              <h1 className="text-base sm:text-lg font-black uppercase tracking-wider text-white">
                {t.promo.title}
              </h1>
              <span className="hidden sm:inline-flex rounded-md bg-red-500/20 px-2 py-0.5 text-[10px] font-mono font-bold text-red-400 border border-red-500/30">
                {t.promo.badge}
              </span>
            </div>
            <p className="text-xs text-zinc-400 hidden sm:block">
              {t.promo.subtitle}
            </p>
          </div>
        </div>

        {/* Right side: Language Switcher */}
        <div className="flex items-center gap-2">
          <button
            id="btn-promo-lang-toggle"
            onClick={toggleLanguage}
            className="flex items-center gap-1.5 rounded-xl border border-zinc-700 bg-zinc-900/80 px-3 py-1.5 text-xs font-bold text-zinc-200 transition hover:border-red-500 hover:bg-zinc-800"
            title="Switch Language / Сменить язык"
          >
            <Languages className="h-4 w-4 text-red-400" />
            <span>{language === 'ru' ? '🇷🇺 RU' : '🇬🇧 EN'}</span>
          </button>
        </div>
      </header>

      {/* Navigation Sub-Tabs */}
      <div className="border-b border-zinc-800 bg-zinc-900/40 px-4 py-2 flex items-center justify-center gap-2 sm:gap-4 overflow-x-auto">
        <button
          onClick={() => setActiveTab('scripts')}
          className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold uppercase tracking-wider transition ${
            activeTab === 'scripts'
              ? 'bg-gradient-to-r from-red-600 to-rose-600 text-white shadow-[0_0_20px_rgba(239,68,68,0.4)]'
              : 'text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200'
          }`}
        >
          <Video className="h-4 w-4" />
          {t.promo.tabScripts}
        </button>

        <button
          onClick={() => setActiveTab('simulator')}
          className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold uppercase tracking-wider transition ${
            activeTab === 'simulator'
              ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-[0_0_20px_rgba(6,182,212,0.4)]'
              : 'text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200'
          }`}
        >
          <Smartphone className="h-4 w-4" />
          {t.promo.tabSimulator}
        </button>

        <button
          onClick={() => setActiveTab('seo')}
          className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold uppercase tracking-wider transition ${
            activeTab === 'seo'
              ? 'bg-gradient-to-r from-amber-600 to-orange-600 text-white shadow-[0_0_20px_rgba(245,158,11,0.4)]'
              : 'text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200'
          }`}
        >
          <Hash className="h-4 w-4" />
          {t.promo.tabSeo}
        </button>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 p-4 sm:p-6 max-w-7xl mx-auto w-full">
        {/* ================= TAB 1: SCRIPTS & HOOKS ================= */}
        {activeTab === 'scripts' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left list of scripts */}
            <div className="lg:col-span-4 space-y-3">
              <h2 className="text-xs uppercase font-mono font-bold tracking-widest text-zinc-400 mb-3 flex items-center gap-2">
                <Flame className="h-4 w-4 text-red-400" />
                {language === 'ru' ? 'ТОПОВЫЕ ВИРУСНЫЕ СЦЕНАРИИ' : 'TOP VIRAL SCRIPT BLUEPRINTS'}
              </h2>

              {VIRAL_SCRIPTS.map((script) => {
                const char = CHARACTERS.find((c) => c.id === script.characterId);
                const isSelected = selectedScript.id === script.id;

                return (
                  <button
                    key={script.id}
                    onClick={() => setSelectedScript(script)}
                    className={`w-full text-left p-4 rounded-2xl border transition-all duration-200 ${
                      isSelected
                        ? 'border-red-500 bg-red-950/30 shadow-[0_0_20px_rgba(239,68,68,0.2)]'
                        : 'border-zinc-800 bg-zinc-900/60 hover:border-zinc-700 hover:bg-zinc-900'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="flex items-center gap-2 text-xs font-bold text-red-400">
                        <span>{char?.avatarIcon || '🤖'}</span>
                        <span>{char?.name.split('(')[0].trim() || 'Character'}</span>
                      </span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-zinc-800 text-zinc-300">
                        {script.duration}
                      </span>
                    </div>

                    <h3 className="text-sm font-bold text-white mb-2 leading-tight">
                      {language === 'ru' ? script.titleRu : script.titleEn}
                    </h3>

                    <p className="text-xs text-zinc-400 line-clamp-2 italic">
                      "{language === 'ru' ? script.hookRu : script.hookEn}"
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Right script viewer & teleprompter */}
            <div className="lg:col-span-8 space-y-4">
              <div className="rounded-2xl border border-zinc-800 bg-zinc-900/80 p-5 sm:p-6 backdrop-blur-md">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800 pb-4 mb-4">
                  <div>
                    <span className="text-xs font-mono uppercase tracking-widest text-red-400 font-bold">
                      {language === 'ru' ? 'СЦЕНАРИЙ ДЛЯ СЪЕМКИ' : 'RECORDING BLUEPRINT'} • {selectedScript.duration}
                    </span>
                    <h2 className="text-xl sm:text-2xl font-black text-white mt-1">
                      {language === 'ru' ? selectedScript.titleRu : selectedScript.titleEn}
                    </h2>
                  </div>

                  <button
                    onClick={() => handleCopyScript(selectedScript)}
                    className="flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-red-500 hover:shadow-[0_0_20px_rgba(239,68,68,0.5)] active:scale-95"
                  >
                    {copiedScriptId === selectedScript.id ? (
                      <>
                        <Check className="h-4 w-4" />
                        {t.promo.copied}
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4" />
                        {t.promo.copyScript}
                      </>
                    )}
                  </button>
                </div>

                {/* Viral Hook Card */}
                <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 mb-4">
                  <div className="flex items-center gap-2 text-xs font-bold text-amber-300 uppercase tracking-wider mb-1">
                    <Sparkles className="h-4 w-4 text-amber-400" />
                    {t.promo.hookLabel}
                  </div>
                  <p className="text-base sm:text-lg font-black text-amber-100 italic">
                    "{language === 'ru' ? selectedScript.hookRu : selectedScript.hookEn}"
                  </p>
                </div>

                {/* Steps & Timeline */}
                <div className="space-y-3">
                  <span className="text-xs font-mono font-bold uppercase tracking-wider text-zinc-400">
                    {t.promo.scriptLabel}
                  </span>

                  {(language === 'ru' ? selectedScript.scriptLinesRu : selectedScript.scriptLinesEn).map(
                    (step, idx) => (
                      <div
                        key={idx}
                        className={`rounded-xl border p-3.5 transition ${
                          step.type === 'hook'
                            ? 'border-red-500/40 bg-red-950/20'
                            : step.type === 'ai'
                            ? 'border-cyan-500/40 bg-cyan-950/20'
                            : step.type === 'cta'
                            ? 'border-emerald-500/40 bg-emerald-950/20'
                            : 'border-zinc-800 bg-zinc-950/50'
                        }`}
                      >
                        <div className="flex items-center justify-between text-xs mb-1">
                          <span className="font-mono font-bold text-red-400">{step.time}</span>
                          <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-zinc-800 text-zinc-400">
                            {step.type.toUpperCase()}
                          </span>
                        </div>
                        <p className="text-sm font-semibold text-white mb-1.5">{step.text}</p>
                        <div className="text-xs text-zinc-400 flex items-center gap-1.5 font-mono">
                          <Eye className="h-3.5 w-3.5 text-zinc-500" />
                          <span>{t.promo.actionLabel}: {step.visual}</span>
                        </div>
                      </div>
                    )
                  )}
                </div>

                {/* Post Caption & Recommended Tags */}
                <div className="mt-5 pt-4 border-t border-zinc-800 space-y-3">
                  <div>
                    <span className="text-xs font-mono font-bold uppercase text-zinc-400">
                      {language === 'ru' ? 'ГОТОВОЕ ОПИСАНИЕ / CAPTION ДЛЯ ПОСТА:' : 'READY POST CAPTION & TAGS:'}
                    </span>
                    <p className="mt-1 text-xs text-zinc-300 bg-zinc-950 p-3 rounded-xl border border-zinc-800 font-sans">
                      {language === 'ru' ? selectedScript.captionRu : selectedScript.captionEn}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap gap-1.5">
                      {(language === 'ru' ? selectedScript.tagsRu : selectedScript.tagsEn).map((tag, idx) => (
                        <span key={idx} className="text-xs font-mono text-red-400 bg-red-950/40 px-2 py-0.5 rounded border border-red-500/20">
                          {tag}
                        </span>
                      ))}
                    </div>

                    <button
                      onClick={() => handleCopyTags(language === 'ru' ? selectedScript.tagsRu : selectedScript.tagsEn)}
                      className="flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-1.5 text-xs text-zinc-200 transition hover:bg-zinc-700"
                    >
                      {copiedTags ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                      <span>{copiedTags ? t.promo.copied : t.promo.copyTags}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================= TAB 2: 9:16 VIDEO SIMULATOR ================= */}
        {activeTab === 'simulator' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Controls & Instructions */}
            <div className="lg:col-span-6 space-y-5">
              <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-6 backdrop-blur-md">
                <div className="flex items-center gap-2 text-xs font-mono uppercase font-bold tracking-widest text-cyan-400 mb-2">
                  <Smartphone className="h-4 w-4" />
                  {language === 'ru' ? 'ИНТЕРАКТИВНЫЙ СИМУЛЯТОР ДЛЯ СЪЕМКИ' : 'INTERACTIVE 9:16 RECORDING STUDIO'}
                </div>
                <h2 className="text-2xl font-black text-white">
                  {language === 'ru' ? 'Запишите вирусный шортс в 1 клик' : 'Record a viral Short in 1 Click'}
                </h2>
                <p className="text-xs text-zinc-400 mt-1">
                  {t.promo.recordInstructions}
                </p>

                {/* Character Picker */}
                <div className="mt-5 space-y-2">
                  <label className="text-xs font-mono font-bold uppercase text-zinc-300">
                    {t.promo.selectCharacter}:
                  </label>
                  <select
                    value={simCharId}
                    onChange={(e) => {
                      setSimCharId(e.target.value);
                      stopDemoPlayer();
                    }}
                    className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
                  >
                    {CHARACTERS.map((char) => (
                      <option key={char.id} value={char.id}>
                        {char.avatarIcon} {char.name} ({char.factionName})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Controls */}
                <div className="mt-6 flex flex-wrap items-center gap-3">
                  {!isPlayingDemo ? (
                    <button
                      onClick={startDemoPlayer}
                      className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 py-3.5 px-6 font-bold text-sm uppercase tracking-wider text-white shadow-[0_0_30px_rgba(239,68,68,0.5)] transition hover:brightness-110 active:scale-95"
                    >
                      <Play className="h-5 w-5 fill-current" />
                      {t.promo.playDemo}
                    </button>
                  ) : (
                    <button
                      onClick={stopDemoPlayer}
                      className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-zinc-800 py-3.5 px-6 font-bold text-sm uppercase tracking-wider text-zinc-200 border border-zinc-700 hover:bg-zinc-700 active:scale-95"
                    >
                      <Square className="h-5 w-5 fill-current" />
                      {t.promo.stopDemo}
                    </button>
                  )}

                  <button
                    onClick={() => setShowTikTokOverlay(!showTikTokOverlay)}
                    className={`rounded-xl border px-4 py-3.5 text-xs font-bold transition ${
                      showTikTokOverlay
                        ? 'border-cyan-500/60 bg-cyan-500/20 text-cyan-300'
                        : 'border-zinc-700 bg-zinc-800 text-zinc-400'
                    }`}
                  >
                    {t.promo.tiktokOverlayToggle}
                  </button>
                </div>

                {/* Practical Screen Record Tip */}
                <div className="mt-6 rounded-xl border border-zinc-800 bg-zinc-950 p-4 text-xs text-zinc-400 space-y-2">
                  <div className="font-bold text-white flex items-center gap-2">
                    <Video className="h-4 w-4 text-red-400" />
                    {language === 'ru' ? 'Как снять идеальный ролик:' : 'How to record the perfect clip:'}
                  </div>
                  <ol className="list-decimal list-inside space-y-1 text-zinc-300">
                    <li>{language === 'ru' ? 'Включите запись экрана на смартфоне (iOS Control Center или Android).' : 'Enable screen recording on your phone (iOS Control Center or Android).'}</li>
                    <li>{language === 'ru' ? 'Нажмите «Запустить демо ролика» и держите телефон вертикально.' : 'Hit "Run Video Demo" and keep phone vertical.'}</li>
                    <li>{language === 'ru' ? 'Обрежьте лишнее, наложите трендовый Skibidi Phonk трек в TikTok/Shorts.' : 'Trim clip, add a trending Skibidi Phonk sound on TikTok/Shorts.'}</li>
                    <li>{language === 'ru' ? 'Вставьте готовые хэштеги из вкладки «Теги» и прикрепите ссылку в шапку!' : 'Paste pre-made tags from "Tags" tab & link in bio!'}</li>
                  </ol>
                </div>
              </div>
            </div>

            {/* Right Phone Frame Mockup (9:16 Aspect Ratio) */}
            <div className="lg:col-span-6 flex justify-center">
              <div className="relative w-[340px] sm:w-[380px] h-[680px] rounded-[42px] border-[6px] border-zinc-800 bg-black shadow-[0_0_50px_rgba(0,0,0,0.9)] overflow-hidden flex flex-col justify-between">
                {/* Dynamic island / top camera */}
                <div className="absolute top-2 left-1/2 -translate-x-1/2 z-30 h-4 w-28 rounded-full bg-zinc-900 border border-zinc-800" />

                {/* Animated Video Canvas Inside */}
                <div className="relative flex-1 bg-gradient-to-b from-zinc-900 via-zinc-950 to-black p-4 flex flex-col justify-between overflow-hidden">
                  {/* Atmospheric background glow and particles */}
                  <div className="absolute inset-0 pointer-events-none opacity-40">
                    <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-64 h-64 rounded-full bg-red-600/30 blur-3xl animate-pulse" />
                    <div className="absolute bottom-1/4 left-1/4 w-48 h-48 rounded-full bg-cyan-600/20 blur-3xl" />
                  </div>

                  {/* Top HUD: In-app status */}
                  <div className="relative z-10 pt-6 flex items-center justify-between">
                    <div className="flex items-center gap-2 rounded-full bg-zinc-900/80 border border-zinc-700 px-3 py-1">
                      <span className="h-2 w-2 rounded-full bg-emerald-500 animate-ping" />
                      <span className="text-[10px] font-mono font-bold tracking-widest text-white uppercase">
                        {isPlayingDemo ? 'LIVE COMMS RECORD' : 'STANDBY READY'}
                      </span>
                    </div>

                    <div className="text-[10px] font-mono text-zinc-400">
                      00:{(demoStep * 7).toString().padStart(2, '0')}
                    </div>
                  </div>

                  {/* Center Stage: Character Avatar + Audio Waveforms + Animated Captions */}
                  <div className="relative z-10 flex flex-col items-center text-center my-auto">
                    {/* Character Frame */}
                    <div className="relative mb-4">
                      <div className="h-28 w-28 rounded-full border-4 border-red-500/60 bg-zinc-900 flex items-center justify-center text-5xl shadow-[0_0_35px_rgba(239,68,68,0.5)]">
                        {activeChar.avatarIcon}
                      </div>
                      {/* Pulse rings */}
                      {isPlayingDemo && (
                        <div className="absolute -inset-3 rounded-full border-2 border-red-500/40 animate-ping pointer-events-none" />
                      )}
                    </div>

                    <h3 className="text-xl font-black text-white uppercase tracking-wider drop-shadow-md">
                      {activeChar.name.split('(')[0].trim()}
                    </h3>

                    <span className="text-xs font-mono text-red-400 font-bold mt-0.5">
                      {activeChar.role}
                    </span>

                    {/* Animated Audio Bars */}
                    <div className="flex items-center gap-1 my-4 h-8">
                      {[18, 36, 60, 24, 75, 45, 80, 30, 65, 40, 20].map((h, i) => (
                        <div
                          key={i}
                          className="w-1 rounded-full bg-red-500 transition-all duration-150"
                          style={{
                            height: isPlayingDemo ? `${Math.max(8, (h * ((i + demoStep) % 3 + 1)) / 3)}px` : '6px',
                            opacity: isPlayingDemo ? 0.9 : 0.4,
                          }}
                        />
                      ))}
                    </div>

                    {/* TikTok Dynamic Captions Box */}
                    <div className="w-full max-w-[290px] rounded-2xl border border-white/20 bg-black/80 p-3.5 backdrop-blur-md shadow-2xl">
                      <p className="text-sm font-black text-yellow-300 leading-snug uppercase tracking-wide">
                        {demoPhrases[demoStep].text}
                      </p>
                      <p className="text-[11px] font-mono text-zinc-400 mt-1">
                        {demoPhrases[demoStep].sub}
                      </p>
                    </div>
                  </div>

                  {/* Bottom: Bio Call To Action */}
                  <div className="relative z-10 text-center pb-2">
                    <div className="rounded-xl bg-gradient-to-r from-red-600 via-rose-600 to-red-600 py-2.5 px-4 text-xs font-black uppercase tracking-widest text-white shadow-[0_0_20px_rgba(239,68,68,0.5)] animate-pulse">
                      {language === 'ru' ? 'СКАЧАТЬ В ШАПКЕ ПРОФИЛЯ ⚡' : 'TEST IN BIO LINK FREE ⚡'}
                    </div>
                  </div>

                  {/* TikTok Overlay UI (Right actions: like, comment, share, sound) */}
                  {showTikTokOverlay && (
                    <div className="absolute right-3 bottom-16 z-20 flex flex-col items-center gap-4 text-white">
                      {/* Avatar */}
                      <div className="relative">
                        <div className="h-10 w-10 rounded-full border-2 border-white bg-red-600 flex items-center justify-center font-black text-xs">
                          ST
                        </div>
                        <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 h-4 w-4 rounded-full bg-red-500 text-white flex items-center justify-center text-[10px] font-black">
                          +
                        </div>
                      </div>

                      {/* Like */}
                      <button
                        onClick={() => {
                          setIsLiked(!isLiked);
                          setSimLikes((prev) => (isLiked ? prev - 1 : prev + 1));
                        }}
                        className="flex flex-col items-center"
                      >
                        <div className={`text-2xl transition ${isLiked ? 'scale-125 text-red-500' : 'text-white'}`}>
                          ❤️
                        </div>
                        <span className="text-[10px] font-mono font-bold mt-0.5">
                          {(simLikes / 1000).toFixed(1)}k
                        </span>
                      </button>

                      {/* Comments */}
                      <div className="flex flex-col items-center">
                        <MessageSquare className="h-6 w-6 text-white" />
                        <span className="text-[10px] font-mono font-bold mt-0.5">1,482</span>
                      </div>

                      {/* Share */}
                      <div className="flex flex-col items-center">
                        <Share2 className="h-6 w-6 text-white" />
                        <span className="text-[10px] font-mono font-bold mt-0.5">9,210</span>
                      </div>

                      {/* Spinning Vinyl */}
                      <div className={`h-8 w-8 rounded-full border-2 border-zinc-600 bg-zinc-900 flex items-center justify-center ${isPlayingDemo ? 'animate-spin' : ''}`}>
                        <span className="text-[8px]">🎵</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================= TAB 3: SEO, HASHTAGS & VIRAL STRATEGY ================= */}
        {activeTab === 'seo' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* English Global Market Strategy */}
              <div className="rounded-2xl border border-blue-500/30 bg-zinc-900/80 p-6 backdrop-blur-md">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">🇬🇧 🇺🇸</span>
                    <h2 className="text-base sm:text-lg font-black uppercase text-white">
                      US / Global Audience Playbook
                    </h2>
                  </div>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-blue-500/20 text-blue-300 border border-blue-500/30">
                    TIKTOK & SHORTS
                  </span>
                </div>

                <p className="text-xs text-zinc-300 leading-relaxed mb-4">
                  The English-speaking Skibidi Toilet fandom has over <strong>80 Billion total views</strong> on YouTube and TikTok. English viewers respond best to high-stakes lore ("Is Titan TV Man gone forever?", "Who is the Secret Agent?"), character tier lists, and direct live call simulations with Watchman of Doom or Astro Assailant.
                </p>

                <div className="space-y-3">
                  <div>
                    <span className="text-xs font-mono font-bold uppercase text-zinc-400">
                      Top Trending Global Hashtags:
                    </span>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {[
                        '#skibiditoilet',
                        '#skibidi77',
                        '#skibidi78',
                        '#skibidi79',
                        '#watchmanofdoom',
                        '#titantvman',
                        '#astrotoilet',
                        '#dafuqboom',
                        '#cameraman',
                        '#skibidifandom',
                        '#lore',
                        '#gaming',
                        '#fyp',
                      ].map((tag) => (
                        <span key={tag} className="text-xs font-mono bg-blue-950/40 text-blue-300 px-2.5 py-1 rounded border border-blue-500/30">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <span className="text-xs font-mono font-bold uppercase text-zinc-400">
                      Peak Posting Hours (US Time):
                    </span>
                    <p className="text-xs text-zinc-300 mt-1">
                      • <strong>12:00 PM – 3:00 PM EST</strong> (School / lunch peak)<br />
                      • <strong>7:00 PM – 10:00 PM EST</strong> (Evening viral surge)
                    </p>
                  </div>
                </div>
              </div>

              {/* Russian CIS Strategy */}
              <div className="rounded-2xl border border-red-500/30 bg-zinc-900/80 p-6 backdrop-blur-md">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">🇷🇺 🇰🇿</span>
                    <h2 className="text-base sm:text-lg font-black uppercase text-white">
                      Стратегия для СНГ и русскоязычного ТикТока
                    </h2>
                  </div>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-red-500/20 text-red-300 border border-red-500/30">
                    VK, YT & TIKTOK
                  </span>
                </div>

                <p className="text-xs text-zinc-300 leading-relaxed mb-4">
                  Русскоязычное комьюнити обожает детальный разбор лора, пасхалки и теории заговоров Секретного Агента. Сценарии «Я позвонил Зараженному Титану в 3 часа ночи» и «Секретная база Скибидистов» стабильно набирают от 100K до 1.5M просмотров в рекомендациях.
                </p>

                <div className="space-y-3">
                  <div>
                    <span className="text-xs font-mono font-bold uppercase text-zinc-400">
                      Топовые русскоязычные хэштеги:
                    </span>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {[
                        '#скибидитуалет',
                        '#титантвмен',
                        '#стражпогибели',
                        '#дафакбум',
                        '#скибиди77',
                        '#скибиди78',
                        '#камерамен',
                        '#спикермен',
                        '#астротуалет',
                        '#секретныйагент',
                        '#рекомендации',
                        '#глобальныереки',
                      ].map((tag) => (
                        <span key={tag} className="text-xs font-mono bg-red-950/40 text-red-300 px-2.5 py-1 rounded border border-red-500/30">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <span className="text-xs font-mono font-bold uppercase text-zinc-400">
                      Лучшее время публикации (МСК):
                    </span>
                    <p className="text-xs text-zinc-300 mt-1">
                      • <strong>15:00 – 17:00 МСК</strong> (Окончание уроков/пар)<br />
                      • <strong>19:30 – 22:30 МСК</strong> (Главный пик активности)
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* General Formula */}
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-3 flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-yellow-400" />
                {language === 'ru' ? 'Золотое правило удержания первых 3 секунд:' : 'The Golden 3-Second Retention Rule:'}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-4">
                  <div className="font-bold text-red-400 mb-1">1. ШОК-ХУК (0-2 сек)</div>
                  <p className="text-zinc-400">Никаких долгих приветствий. Начинайте со звука вызова или фразы: «Он ответил?!»</p>
                </div>
                <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-4">
                  <div className="font-bold text-cyan-400 mb-1">2. ЭМОЦИОНАЛЬНЫЙ ОТВЕТ (2-18 сек)</div>
                  <p className="text-zinc-400">Покажите реплику персонажа с визуальными эффектами и звуком из приложения.</p>
                </div>
                <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-4">
                  <div className="font-bold text-emerald-400 mb-1">3. ПРИЗЫВ К ДЕЙСТВИЮ (18-25 сек)</div>
                  <p className="text-zinc-400">«Ссылка в профиле — успей протестировать пока не удалили!»</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
