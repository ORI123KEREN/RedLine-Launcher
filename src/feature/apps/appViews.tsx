import { useEffect, useState } from 'react';
import {
  Camera,
  Check,
  Delete,
  Globe,
  Navigation,
  Pause,
  Phone,
  PhoneOff,
  Play,
  Plus,
  Search,
  Send,
  SkipBack,
  SkipForward,
  Timer,
} from 'lucide-react';
import type { ResolvedThemeTokens } from '../../core/designsystem/theme';
import type { ContactItem, LanguageCode, ResolvedApp } from '../../core/model/types';
import { evaluateExpression } from '../../core/search/inlineCalculator';

export interface AppViewProps {
  app: ResolvedApp;
  language: LanguageCode;
  tokens: ResolvedThemeTokens;
  now: Date;
  initialContact?: ContactItem;
  initialSearchQuery?: string;
}

/* ==================== 1. MESSAGING (WhatsApp / Telegram / Slack) ==================== */
export function MessagingAppView({ app, language, tokens }: AppViewProps) {
  const isHe = language === 'he';
  const [selectedChatId, setSelectedChatId] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  const [chats, setChats] = useState(() =>
    app.isWorkProfile
      ? [
          {
            id: 'w1',
            name: isHe ? 'צוות מוצר Redline' : 'Redline Product Team',
            time: '11:24',
            messages: [
              { fromMe: false, text: isHe ? 'הגרסה של שלב 1 מוכנה לבדיקה?' : 'Is Stage 1 build ready for QA?' },
              { fromMe: true, text: isHe ? 'כן, הכל עובר חלק ב-120Hz.' : 'Yes, smooth 120Hz across the board.' },
            ],
          },
          {
            id: 'w2',
            name: isHe ? 'נועה לוי' : 'Noa Levi',
            time: '09:50',
            messages: [
              { fromMe: false, text: isHe ? 'שלחתי את האייקונים המונוכרומיים.' : 'Sent over the monochrome icons.' },
            ],
          },
        ]
      : [
          {
            id: 'c1',
            name: isHe ? 'שלום כהן' : 'Shalom Cohen',
            time: '11:32',
            messages: [
              { fromMe: false, text: isHe ? 'מתי נפגשים לקפה היום?' : 'Coffee later today?' },
              { fromMe: true, text: isHe ? 'בסביבות 17:00, מתאים?' : 'Around 5pm works?' },
            ],
          },
          {
            id: 'c2',
            name: isHe ? 'דניאל אברהם' : 'Daniel Avraham',
            time: '10:15',
            messages: [
              { fromMe: false, text: isHe ? 'ראית את העדכון החדש של Redline?' : 'Have you seen the new Redline build?' },
            ],
          },
          {
            id: 'c3',
            name: isHe ? 'משפחה' : 'Family',
            time: '08:40',
            messages: [
              { fromMe: false, text: isHe ? 'שבת שלום לכולם!' : 'Have a great weekend everyone!' },
            ],
          },
        ]
  );

  const activeChat = chats.find((c) => c.id === selectedChatId) ?? null;

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeChat || !draft.trim()) return;
    const text = draft.trim();
    setChats((prev) =>
      prev.map((c) =>
        c.id === activeChat.id
          ? { ...c, time: isHe ? 'עכשיו' : 'Now', messages: [...c.messages, { fromMe: true, text }] }
          : c
      )
    );
    setDraft('');
  };

  if (activeChat) {
    return (
      <div className="flex h-full flex-col">
        <div
          className="flex items-center justify-between px-4 py-2.5 text-[13px]"
          style={{ borderBottom: `1px solid ${tokens.borderSubtle}` }}
        >
          <span className="font-semibold">{activeChat.name}</span>
          <button
            type="button"
            onClick={() => setSelectedChatId(null)}
            className="text-[12px] font-medium"
            style={{ color: tokens.textSecondary }}
          >
            {isHe ? 'כל השיחות' : 'All chats'}
          </button>
        </div>

        <div className="no-scrollbar flex flex-1 flex-col gap-2.5 overflow-y-auto p-4">
          {activeChat.messages.map((m, idx) => (
            <div
              key={idx}
              className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed ${
                m.fromMe ? 'self-end' : 'self-start'
              }`}
              style={{
                backgroundColor: m.fromMe ? tokens.accentColor : tokens.surfaceBg,
                color: m.fromMe ? '#FFFFFF' : tokens.textPrimary,
                border: m.fromMe ? 'none' : `1px solid ${tokens.borderSubtle}`,
              }}
            >
              {m.text}
            </div>
          ))}
        </div>

        <form
          onSubmit={handleSend}
          className="flex items-center gap-2 px-3 py-3"
          style={{ borderTop: `1px solid ${tokens.borderSubtle}` }}
        >
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={isHe ? 'הקלד הודעה...' : 'Type a message...'}
            aria-label={isHe ? 'הקלד הודעה' : 'Type a message'}
            className="h-10 flex-1 rounded-full px-4 text-[13px] outline-none"
            style={{
              backgroundColor: tokens.surfaceBg,
              border: `1px solid ${tokens.borderSubtle}`,
              color: tokens.textPrimary,
            }}
          />
          <button
            type="submit"
            aria-label={isHe ? 'שלח' : 'Send'}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white"
            style={{ backgroundColor: tokens.accentColor }}
          >
            <Send size={15} />
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-1.5 p-4">
      {chats.map((chat) => {
        const lastMsg = chat.messages[chat.messages.length - 1];
        return (
          <button
            key={chat.id}
            type="button"
            onClick={() => setSelectedChatId(chat.id)}
            className="flex min-h-[62px] w-full items-center justify-between gap-3 rounded-2xl px-4 py-3 text-start transition-colors"
            style={{
              backgroundColor: tokens.surfaceBg,
              border: `1px solid ${tokens.borderSubtle}`,
            }}
          >
            <div className="min-w-0 flex-1">
              <div className="truncate text-[14px] font-semibold">{chat.name}</div>
              <div className="mt-0.5 truncate text-[12px]" style={{ color: tokens.textSecondary }}>
                {lastMsg?.text}
              </div>
            </div>
            <span className="font-mono-clock shrink-0 text-[11px]" style={{ color: tokens.textMuted }}>
              {chat.time}
            </span>
          </button>
        );
      })}
    </div>
  );
}

/* ==================== 2. PHONE / DIALER ==================== */
export function PhoneAppView({ language, tokens, initialContact }: AppViewProps) {
  const isHe = language === 'he';
  const [digits, setDigits] = useState(initialContact?.phone ?? '');
  const [callingTarget, setCallingTarget] = useState<string | null>(
    initialContact ? `${initialContact.name} · ${initialContact.phone}` : null
  );

  if (callingTarget) {
    return (
      <div className="flex h-full flex-col items-center justify-between px-6 py-14 text-center">
        <div className="flex flex-col items-center gap-2">
          <span className="text-[12px]" style={{ color: tokens.textSecondary }}>
            {isHe ? 'מחייג...' : 'Calling...'}
          </span>
          <h3 className="text-[22px] font-semibold tracking-tight">{callingTarget}</h3>
        </div>
        <button
          type="button"
          onClick={() => setCallingTarget(null)}
          aria-label={isHe ? 'סיים שיחה' : 'End call'}
          className="flex h-16 w-16 items-center justify-center rounded-full text-white shadow-lg"
          style={{ backgroundColor: tokens.accentColor }}
        >
          <PhoneOff size={24} />
        </button>
      </div>
    );
  }

  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'];

  return (
    <div className="flex h-full flex-col justify-between p-5">
      <div className="flex min-h-[76px] items-center justify-center">
        <span dir="ltr" className="font-mono-clock text-[28px] font-medium tracking-wider">
          {digits || (isHe ? 'הקלד מספר' : 'Enter number')}
        </span>
      </div>

      <div className="flex flex-col gap-5">
        <div dir="ltr" className="grid grid-cols-3 gap-3">
          {keys.map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setDigits((d) => (d.length < 15 ? d + k : d))}
              className="font-mono-clock flex h-14 items-center justify-center rounded-2xl text-[20px] font-medium active:scale-95"
              style={{
                backgroundColor: tokens.surfaceBg,
                border: `1px solid ${tokens.borderSubtle}`,
              }}
            >
              {k}
            </button>
          ))}
        </div>

        <div className="flex items-center justify-center gap-4">
          <button
            type="button"
            disabled={!digits}
            onClick={() => setCallingTarget(digits)}
            aria-label={isHe ? 'חייג' : 'Call'}
            className="flex h-14 w-28 items-center justify-center rounded-full text-white disabled:opacity-40"
            style={{ backgroundColor: tokens.accentColor }}
          >
            <Phone size={20} />
          </button>
          {digits && (
            <button
              type="button"
              onClick={() => setDigits((d) => d.slice(0, -1))}
              aria-label={isHe ? 'מחק ספרה' : 'Backspace'}
              className="flex h-12 w-12 items-center justify-center rounded-full"
              style={{ backgroundColor: tokens.surfaceBg }}
            >
              <Delete size={18} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/* ==================== 3. CAMERA ==================== */
export function CameraAppView({ language, tokens }: AppViewProps) {
  const isHe = language === 'he';
  const [zoom, setZoom] = useState<'0.5×' | '1×' | '2×'>('1×');
  const [mode, setMode] = useState<'photo' | 'portrait' | 'video'>('photo');
  const [shots, setShots] = useState(0);
  const [flash, setFlash] = useState(false);

  const capture = () => {
    setFlash(true);
    setShots((s) => s + 1);
    window.setTimeout(() => setFlash(false), 160);
  };

  return (
    <div className="flex h-full flex-col justify-between bg-black p-5 text-white">
      <div className="relative flex flex-1 items-center justify-center overflow-hidden rounded-3xl border border-white/10 bg-[#0B0C10]">
        <div
          className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3 opacity-20"
          aria-hidden="true"
        >
          {Array.from({ length: 9 }).map((_, i) => (
            <div key={i} className="border border-white/15" />
          ))}
        </div>
        <div className="flex flex-col items-center gap-2 opacity-60">
          <Camera size={28} strokeWidth={1.5} />
          <span className="font-mono-clock text-[12px]">
            {zoom} · {shots > 0 ? `${shots} ${isHe ? 'תמונות' : 'captured'}` : isHe ? 'מוכן לצילום' : 'Ready'}
          </span>
        </div>
        {flash && <div className="absolute inset-0 bg-white/80" aria-hidden="true" />}
      </div>

      <div className="mt-5 flex flex-col items-center gap-4">
        <div className="flex items-center gap-2">
          {(['0.5×', '1×', '2×'] as const).map((z) => (
            <button
              key={z}
              type="button"
              onClick={() => setZoom(z)}
              className="font-mono-clock h-8 min-w-[40px] rounded-full px-2.5 text-[11px] font-medium"
              style={{
                backgroundColor: zoom === z ? '#FFFFFF' : 'rgba(255,255,255,0.10)',
                color: zoom === z ? '#000000' : '#FFFFFF',
              }}
            >
              {z}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-5 text-[12px]">
          {(
            [
              { id: 'photo', he: 'תמונה', en: 'Photo' },
              { id: 'portrait', he: 'פורטרט', en: 'Portrait' },
              { id: 'video', he: 'וידאו', en: 'Video' },
            ] as const
          ).map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setMode(m.id)}
              style={{
                color: mode === m.id ? '#FFFFFF' : 'rgba(255,255,255,0.45)',
                fontWeight: mode === m.id ? 600 : 400,
              }}
            >
              {isHe ? m.he : m.en}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={capture}
          aria-label={isHe ? 'צלם' : 'Capture'}
          className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-white p-1 active:scale-95"
        >
          <span
            className="h-full w-full rounded-full"
            style={{ backgroundColor: mode === 'video' ? tokens.accentColor : '#FFFFFF' }}
          />
        </button>
      </div>
    </div>
  );
}

/* ==================== 4. MUSIC / VIDEO (Spotify / YouTube / Podcasts) ==================== */
export function MediaAppView({ app, language, tokens }: AppViewProps) {
  const isHe = language === 'he';
  const isVideo = app.packageName.includes('youtube');
  const items = isVideo
    ? [
        { id: '1', title: isHe ? 'עיצוב מערכות מינימליסטיות ב-120Hz' : 'Minimalist 120Hz UI Engineering', meta: '14:22' },
        { id: '2', title: isHe ? 'סקירת Android 15 · Jetpack Compose' : 'Android 15 & Jetpack Compose Deep Dive', meta: '21:05' },
        { id: '3', title: isHe ? 'טיפוגרפיה מונוספייס בממשקי מובייל' : 'Monospace Typography on Mobile', meta: '09:48' },
      ]
    : [
        { id: '1', title: 'Midnight Architecture', meta: 'Nils Frahm · 4:18' },
        { id: '2', title: 'Quiet Focus Session', meta: 'Ólafur Arnalds · 3:52' },
        { id: '3', title: 'Obsidian Horizon', meta: 'Rival Consoles · 5:04' },
      ];

  const [activeIdx, setActiveIdx] = useState(0);
  const [playing, setPlaying] = useState(true);
  const current = items[activeIdx];

  return (
    <div className="flex h-full flex-col gap-4 p-4">
      <div
        className="flex flex-col gap-4 rounded-2xl p-5"
        style={{
          backgroundColor: tokens.surfaceBg,
          border: `1px solid ${tokens.borderSubtle}`,
        }}
      >
        <div className="text-[11px] font-medium" style={{ color: tokens.textMuted }}>
          {playing ? (isHe ? 'מתנגן כעת' : 'Now Playing') : isHe ? 'מושהה' : 'Paused'}
        </div>
        <div>
          <div className="text-[17px] font-semibold leading-snug">{current.title}</div>
          <div className="mt-1 font-mono-clock text-[12px]" style={{ color: tokens.textSecondary }}>
            {current.meta}
          </div>
        </div>
        <div className="h-1 w-full overflow-hidden rounded-full" style={{ backgroundColor: tokens.surfaceElevated }}>
          <div
            className="h-full rounded-full"
            style={{ width: playing ? '42%' : '20%', backgroundColor: tokens.accentColor }}
          />
        </div>
        <div className="flex items-center justify-center gap-6 pt-1">
          <button
            type="button"
            onClick={() => setActiveIdx((i) => (i - 1 + items.length) % items.length)}
            aria-label={isHe ? 'הקודם' : 'Previous'}
            className="flex h-11 w-11 items-center justify-center rounded-full"
            style={{ backgroundColor: tokens.surfaceElevated }}
          >
            <SkipBack size={16} />
          </button>
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? (isHe ? 'השהה' : 'Pause') : isHe ? 'נגן' : 'Play'}
            className="flex h-12 w-12 items-center justify-center rounded-full text-white"
            style={{ backgroundColor: tokens.accentColor }}
          >
            {playing ? <Pause size={18} /> : <Play size={18} />}
          </button>
          <button
            type="button"
            onClick={() => setActiveIdx((i) => (i + 1) % items.length)}
            aria-label={isHe ? 'הבא' : 'Next'}
            className="flex h-11 w-11 items-center justify-center rounded-full"
            style={{ backgroundColor: tokens.surfaceElevated }}
          >
            <SkipForward size={16} />
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        {items.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              setActiveIdx(idx);
              setPlaying(true);
            }}
            className="flex min-h-[52px] items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-start"
            style={{
              backgroundColor: idx === activeIdx ? tokens.surfaceElevated : tokens.surfaceBg,
              border: `1px solid ${tokens.borderSubtle}`,
            }}
          >
            <span className="truncate text-[13px] font-medium">{item.title}</span>
            <span className="font-mono-clock shrink-0 text-[11px]" style={{ color: tokens.textMuted }}>
              {item.meta}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

/* ==================== 5. NAVIGATION (Waze / Maps / Moovit) ==================== */
export function NavigationAppView({ language, tokens }: AppViewProps) {
  const isHe = language === 'he';
  const destinations = [
    { id: 'home', name: isHe ? 'הבית' : 'Home', eta: isHe ? '18 דק׳ · 11.4 ק״מ' : '18 min · 11.4 km' },
    { id: 'work', name: isHe ? 'עבודה' : 'Work', eta: isHe ? '24 דק׳ · 16.2 ק״מ' : '24 min · 16.2 km' },
    { id: 'tlv', name: isHe ? 'מרכז תל אביב' : 'Central Tel Aviv', eta: isHe ? '14 דק׳ · 6.8 ק״מ' : '14 min · 6.8 km' },
  ];
  const [selectedId, setSelectedId] = useState<string>('home');
  const [navigating, setNavigating] = useState(false);
  const selected = destinations.find((d) => d.id === selectedId) ?? destinations[0];

  return (
    <div className="flex h-full flex-col gap-4 p-4">
      <div
        className="flex flex-col gap-2 rounded-2xl p-5"
        style={{
          backgroundColor: tokens.surfaceBg,
          border: `1px solid ${tokens.borderSubtle}`,
        }}
      >
        <div className="flex items-center justify-between">
          <span className="text-[12px]" style={{ color: tokens.textMuted }}>
            {navigating ? (isHe ? 'ניווט פעיל' : 'Active Route') : isHe ? 'מסלול מהיר' : 'Fastest Route'}
          </span>
          <Navigation size={16} style={{ color: navigating ? tokens.accentColor : tokens.textSecondary }} />
        </div>
        <div className="text-[20px] font-semibold">{selected.name}</div>
        <div className="font-mono-clock text-[13px]" style={{ color: tokens.textSecondary }}>
          {selected.eta}
        </div>
        <button
          type="button"
          onClick={() => setNavigating((n) => !n)}
          className="mt-3 h-11 w-full rounded-full text-[13px] font-semibold text-white"
          style={{ backgroundColor: navigating ? '#374151' : tokens.accentColor }}
        >
          {navigating ? (isHe ? 'עצור ניווט' : 'Stop Navigation') : isHe ? 'צא לדרך' : 'Start Navigation'}
        </button>
      </div>

      <div className="flex flex-col gap-1.5">
        {destinations.map((dest) => (
          <button
            key={dest.id}
            type="button"
            onClick={() => {
              setSelectedId(dest.id);
              setNavigating(false);
            }}
            className="flex min-h-[52px] items-center justify-between rounded-xl px-4 py-2.5 text-start"
            style={{
              backgroundColor: dest.id === selectedId ? tokens.surfaceElevated : tokens.surfaceBg,
              border: `1px solid ${tokens.borderSubtle}`,
            }}
          >
            <span className="text-[14px] font-medium">{dest.name}</span>
            <span className="font-mono-clock text-[12px]" style={{ color: tokens.textMuted }}>
              {dest.eta}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

/* ==================== 6. MAIL (Gmail / Work Mail) ==================== */
export function MailAppView({ language, tokens }: AppViewProps) {
  const isHe = language === 'he';
  const [openId, setOpenId] = useState<string | null>(null);
  const emails = [
    {
      id: 'm1',
      from: 'Google Play Console',
      subject: isHe ? 'Redline 2.0 מוכן לבדיקה פנימית' : 'Redline 2.0 Internal Testing Ready',
      body: isHe
        ? 'גרסת הבדיקה של Redline 2.0 זמינה כעת להתקנה על המכשירים שלך.'
        : 'Your internal testing release of Redline 2.0 is now ready to install.',
      time: '11:10',
    },
    {
      id: 'm2',
      from: isHe ? 'מיכל שפירא' : 'Michal Shapira',
      subject: isHe ? 'עדכון טיפוגרפיה ומרווחים' : 'Typography & Spacing Polish',
      body: isHe
        ? 'היי, בדקתי את מסך הבית החדש — השעון עם tnum והחיפוש המאוחד נראים מעולה.'
        : 'Reviewed the updated Home Screen — the tnum clock and unified pill dock look super sharp.',
      time: '09:35',
    },
  ];

  return (
    <div className="flex flex-col gap-2 p-4">
      {emails.map((mail) => {
        const expanded = openId === mail.id;
        return (
          <button
            key={mail.id}
            type="button"
            onClick={() => setOpenId(expanded ? null : mail.id)}
            className="flex w-full flex-col gap-1 rounded-2xl p-4 text-start"
            style={{
              backgroundColor: tokens.surfaceBg,
              border: `1px solid ${tokens.borderSubtle}`,
            }}
          >
            <div className="flex w-full items-center justify-between">
              <span className="text-[13px] font-semibold">{mail.from}</span>
              <span className="font-mono-clock text-[11px]" style={{ color: tokens.textMuted }}>
                {mail.time}
              </span>
            </div>
            <div className="text-[14px] font-medium">{mail.subject}</div>
            {expanded && (
              <p className="mt-2 text-[13px] leading-relaxed" style={{ color: tokens.textSecondary }}>
                {mail.body}
              </p>
            )}
          </button>
        );
      })}
    </div>
  );
}

/* ==================== 7. CLOCK / ALARMS ==================== */
export function ClockAppView({ language, tokens, now }: AppViewProps) {
  const isHe = language === 'he';
  const [alarms, setAlarms] = useState([
    { id: 'a1', time: '07:00', label: isHe ? 'ימי עבודה' : 'Weekdays', enabled: true },
    { id: 'a2', time: '08:30', label: isHe ? 'סוף שבוע' : 'Weekend', enabled: false },
  ]);
  const [swMs, setSwMs] = useState(0);
  const [swRunning, setSwRunning] = useState(false);

  useEffect(() => {
    if (!swRunning) return;
    const id = window.setInterval(() => setSwMs((v) => v + 100), 100);
    return () => window.clearInterval(id);
  }, [swRunning]);

  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const ss = String(now.getSeconds()).padStart(2, '0');

  return (
    <div className="flex flex-col gap-5 p-4">
      <div
        className="flex flex-col items-center rounded-2xl py-6"
        style={{ backgroundColor: tokens.surfaceBg, border: `1px solid ${tokens.borderSubtle}` }}
      >
        <div dir="ltr" className="font-mono-clock text-[36px] font-medium">
          {hh}:{mm}:{ss}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        {alarms.map((alarm) => (
          <button
            key={alarm.id}
            type="button"
            role="switch"
            aria-checked={alarm.enabled}
            onClick={() =>
              setAlarms((prev) =>
                prev.map((a) => (a.id === alarm.id ? { ...a, enabled: !a.enabled } : a))
              )
            }
            className="flex min-h-[60px] items-center justify-between rounded-2xl px-4 py-3 text-start"
            style={{ backgroundColor: tokens.surfaceBg, border: `1px solid ${tokens.borderSubtle}` }}
          >
            <div>
              <div dir="ltr" className="font-mono-clock text-[20px] font-medium">
                {alarm.time}
              </div>
              <div className="text-[12px]" style={{ color: tokens.textSecondary }}>
                {alarm.label}
              </div>
            </div>
            <span
              className="flex h-6 w-11 items-center rounded-full p-0.5 transition-colors"
              style={{ backgroundColor: alarm.enabled ? tokens.accentColor : tokens.surfaceElevated }}
            >
              <span
                className="h-5 w-5 rounded-full bg-white"
                style={{ marginInlineStart: alarm.enabled ? 'auto' : '0' }}
              />
            </span>
          </button>
        ))}
      </div>

      <div
        className="flex items-center justify-between rounded-2xl px-4 py-3.5"
        style={{ backgroundColor: tokens.surfaceBg, border: `1px solid ${tokens.borderSubtle}` }}
      >
        <div className="flex items-center gap-2.5">
          <Timer size={16} style={{ color: tokens.textSecondary }} />
          <span dir="ltr" className="font-mono-clock text-[18px] font-medium">
            {(swMs / 1000).toFixed(1)}s
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSwRunning((r) => !r)}
            className="rounded-full px-3.5 py-1.5 text-[12px] font-semibold text-white"
            style={{ backgroundColor: tokens.accentColor }}
          >
            {swRunning ? (isHe ? 'עצור' : 'Stop') : isHe ? 'התחל' : 'Start'}
          </button>
          <button
            type="button"
            onClick={() => {
              setSwRunning(false);
              setSwMs(0);
            }}
            className="rounded-full px-3 py-1.5 text-[12px]"
            style={{ backgroundColor: tokens.surfaceElevated }}
          >
            {isHe ? 'איפוס' : 'Reset'}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ==================== 8. CALENDAR ==================== */
export function CalendarAppView({ language, tokens, now }: AppViewProps) {
  const isHe = language === 'he';
  const monthLabel = new Intl.DateTimeFormat(isHe ? 'he-IL' : 'en-US', {
    month: 'long',
    year: 'numeric',
  }).format(now);
  const today = now.getDate();

  return (
    <div className="flex flex-col gap-4 p-4">
      <div
        className="rounded-2xl p-4"
        style={{ backgroundColor: tokens.surfaceBg, border: `1px solid ${tokens.borderSubtle}` }}
      >
        <div className="mb-3 text-[15px] font-semibold">{monthLabel}</div>
        <div className="grid grid-cols-7 gap-1.5 text-center font-mono-clock text-[12px]">
          {Array.from({ length: 30 }, (_, i) => i + 1).map((day) => {
            const isToday = day === today;
            return (
              <div
                key={day}
                className="flex h-8 items-center justify-center rounded-full"
                style={{
                  backgroundColor: isToday ? tokens.accentColor : 'transparent',
                  color: isToday ? '#FFFFFF' : tokens.textPrimary,
                  fontWeight: isToday ? 600 : 400,
                }}
              >
                {day}
              </div>
            );
          })}
        </div>
      </div>

      <div
        className="rounded-2xl p-4"
        style={{ backgroundColor: tokens.surfaceBg, border: `1px solid ${tokens.borderSubtle}` }}
      >
        <div className="text-[12px]" style={{ color: tokens.textMuted }}>
          {isHe ? 'היום' : 'Today'}
        </div>
        <div className="mt-1.5 text-[14px] font-medium">
          {isHe ? 'סקירת גרסת Redline 2.0' : 'Redline 2.0 Milestone Review'}
        </div>
        <div className="mt-0.5 font-mono-clock text-[12px]" style={{ color: tokens.textSecondary }}>
          15:00 – 15:45
        </div>
      </div>
    </div>
  );
}

/* ==================== 9. CALCULATOR ==================== */
export function CalculatorAppView({ tokens }: AppViewProps) {
  const [expr, setExpr] = useState('');
  const evaluated = evaluateExpression(expr);
  const buttons = ['7', '8', '9', '/', '4', '5', '6', '*', '1', '2', '3', '-', 'C', '0', '.', '+'];

  return (
    <div className="flex h-full flex-col justify-between p-4">
      <div
        className="flex flex-col items-end justify-end rounded-2xl p-5 min-h-[120px]"
        style={{ backgroundColor: tokens.surfaceBg, border: `1px solid ${tokens.borderSubtle}` }}
      >
        <div dir="ltr" className="font-mono-clock text-[22px] opacity-75">
          {expr || '0'}
        </div>
        <div dir="ltr" className="mt-1 font-mono-clock text-[34px] font-semibold">
          {evaluated ? `= ${evaluated.formatted}` : ''}
        </div>
      </div>

      <div dir="ltr" className="grid grid-cols-4 gap-2.5">
        {buttons.map((b) => (
          <button
            key={b}
            type="button"
            onClick={() => {
              if (b === 'C') setExpr('');
              else setExpr((prev) => prev + b);
            }}
            className="font-mono-clock flex h-14 items-center justify-center rounded-2xl text-[18px] font-medium active:scale-95"
            style={{
              backgroundColor: ['/', '*', '-', '+'].includes(b)
                ? tokens.surfaceElevated
                : b === 'C'
                  ? `${tokens.accentColor}22`
                  : tokens.surfaceBg,
              color: b === 'C' ? tokens.accentColor : tokens.textPrimary,
              border: `1px solid ${tokens.borderSubtle}`,
            }}
          >
            {b}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ==================== 10. NOTES & TASKS ==================== */
export function NotesTasksAppView({ language, tokens }: AppViewProps) {
  const isHe = language === 'he';
  const [draft, setDraft] = useState('');
  const [items, setItems] = useState([
    { id: 'n1', text: isHe ? 'לבדוק מעקף AMOLED בשחור מוחלט' : 'Verify AMOLED pure black mode', done: true },
    { id: 'n2', text: isHe ? 'להכין רשימת אפליקציות לשלב 2' : 'Prepare Stage 2 app limit list', done: false },
  ]);

  const addItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    setItems((prev) => [{ id: String(Date.now()), text: draft.trim(), done: false }, ...prev]);
    setDraft('');
  };

  return (
    <div className="flex flex-col gap-4 p-4">
      <form onSubmit={addItem} className="flex items-center gap-2">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={isHe ? 'הוסף פתק או משימה...' : 'Add a note or task...'}
          className="h-11 flex-1 rounded-full px-4 text-[13px] outline-none"
          style={{
            backgroundColor: tokens.surfaceBg,
            border: `1px solid ${tokens.borderSubtle}`,
            color: tokens.textPrimary,
          }}
        />
        <button
          type="submit"
          aria-label={isHe ? 'הוסף' : 'Add'}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white"
          style={{ backgroundColor: tokens.accentColor }}
        >
          <Plus size={16} />
        </button>
      </form>

      <div className="flex flex-col gap-2">
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() =>
              setItems((prev) =>
                prev.map((i) => (i.id === item.id ? { ...i, done: !i.done } : i))
              )
            }
            className="flex min-h-[50px] items-center gap-3 rounded-2xl px-4 py-3 text-start"
            style={{ backgroundColor: tokens.surfaceBg, border: `1px solid ${tokens.borderSubtle}` }}
          >
            <span
              className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border"
              style={{
                borderColor: item.done ? tokens.accentColor : tokens.textMuted,
                backgroundColor: item.done ? tokens.accentColor : 'transparent',
                color: '#FFFFFF',
              }}
            >
              {item.done && <Check size={12} strokeWidth={2.5} />}
            </span>
            <span
              className={`text-[14px] ${item.done ? 'line-through opacity-50' : ''}`}
            >
              {item.text}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

/* ==================== 11. CHROME / WEB SEARCH ==================== */
export function BrowserAppView({ language, tokens, initialSearchQuery }: AppViewProps) {
  const isHe = language === 'he';
  const [urlQuery, setUrlQuery] = useState(initialSearchQuery ?? '');
  const [submitted, setSubmitted] = useState(initialSearchQuery ?? '');

  return (
    <div className="flex flex-col gap-4 p-4">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setSubmitted(urlQuery.trim());
        }}
        className="flex h-11 items-center gap-2.5 rounded-full px-4"
        style={{ backgroundColor: tokens.surfaceBg, border: `1px solid ${tokens.borderSubtle}` }}
      >
        <Search size={15} style={{ color: tokens.textMuted }} />
        <input
          type="text"
          value={urlQuery}
          onChange={(e) => setUrlQuery(e.target.value)}
          placeholder={isHe ? 'חפש או הקלד כתובת...' : 'Search or type URL...'}
          className="w-full bg-transparent text-[13px] outline-none"
          style={{ color: tokens.textPrimary }}
        />
      </form>

      {submitted ? (
        <div className="flex flex-col gap-2.5">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="rounded-2xl p-4"
              style={{ backgroundColor: tokens.surfaceBg, border: `1px solid ${tokens.borderSubtle}` }}
            >
              <div className="flex items-center gap-2 text-[11px]" style={{ color: tokens.textMuted }}>
                <Globe size={12} />
                <span>web.result/{n}</span>
              </div>
              <div className="mt-1 text-[14px] font-semibold">
                {submitted} — {isHe ? `תוצאה ${n}` : `Result ${n}`}
              </div>
              <div className="mt-1 text-[12px]" style={{ color: tokens.textSecondary }}>
                {isHe
                  ? `מידע עדכני ותוצאות חיפוש מהירות עבור "${submitted}".`
                  : `Quick web results and summary for "${submitted}".`}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2.5">
          {['Wikipedia', 'GitHub', 'Android Docs', 'News'].map((site) => (
            <button
              key={site}
              type="button"
              onClick={() => {
                setUrlQuery(site);
                setSubmitted(site);
              }}
              className="flex h-16 items-center justify-center rounded-2xl text-[13px] font-medium"
              style={{ backgroundColor: tokens.surfaceBg, border: `1px solid ${tokens.borderSubtle}` }}
            >
              {site}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* ==================== 12. UTILITY & GENERAL APPS (Photos, Bit, Bank, Wolt, Files, Settings) ==================== */
export function UtilityAppView({ app, language, tokens }: AppViewProps) {
  const isHe = language === 'he';

  if (app.packageName.includes('photos')) {
    return (
      <div className="grid grid-cols-3 gap-2 p-4">
        {Array.from({ length: 9 }).map((_, idx) => (
          <div
            key={idx}
            className="aspect-square rounded-xl"
            style={{
              background:
                idx % 2 === 0
                  ? 'linear-gradient(135deg, #222631 0%, #12141A 100%)'
                  : 'linear-gradient(135deg, #1A1D26 0%, #2D2225 100%)',
              border: `1px solid ${tokens.borderSubtle}`,
            }}
          />
        ))}
      </div>
    );
  }

  if (app.packageName.includes('bit') || app.packageName.includes('bank')) {
    return (
      <div className="flex flex-col gap-3 p-4">
        <div
          className="rounded-2xl p-5"
          style={{ backgroundColor: tokens.surfaceBg, border: `1px solid ${tokens.borderSubtle}` }}
        >
          <div className="text-[12px]" style={{ color: tokens.textMuted }}>
            {isHe ? 'יתרה זמינה' : 'Available Balance'}
          </div>
          <div dir="ltr" className="mt-1 font-mono-clock text-[28px] font-semibold">
            ₪ 12,480.00
          </div>
        </div>
        <div
          className="flex items-center justify-between rounded-2xl px-4 py-3.5 text-[13px]"
          style={{ backgroundColor: tokens.surfaceBg, border: `1px solid ${tokens.borderSubtle}` }}
        >
          <span>{isHe ? 'העברה אחרונה · קפה' : 'Last transfer · Coffee'}</span>
          <span dir="ltr" className="font-mono-clock" style={{ color: tokens.textSecondary }}>
            -₪24
          </span>
        </div>
      </div>
    );
  }

  const rows = [
    {
      label: isHe ? 'סטטוס אפליקציה' : 'App Status',
      value: isHe ? 'פעילה' : 'Active',
    },
    {
      label: isHe ? 'חבילה' : 'Package',
      value: app.packageName,
      mono: true,
    },
    {
      label: isHe ? 'גרסה' : 'Version',
      value: app.versionName,
      mono: true,
    },
    {
      label: isHe ? 'פרופיל' : 'Profile',
      value: app.isWorkProfile
        ? isHe
          ? 'עבודה'
          : 'Work'
        : isHe
          ? 'אישי'
          : 'Personal',
    },
  ];

  return (
    <div className="flex flex-col gap-2.5 p-4">
      {rows.map((r) => (
        <div
          key={r.label}
          className="flex items-center justify-between rounded-2xl px-4 py-3.5 text-[13px]"
          style={{ backgroundColor: tokens.surfaceBg, border: `1px solid ${tokens.borderSubtle}` }}
        >
          <span style={{ color: tokens.textSecondary }}>{r.label}</span>
          <span className={r.mono ? 'font-mono-clock text-[12px]' : 'font-medium'}>
            {r.value}
          </span>
        </div>
      ))}
    </div>
  );
}
