import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Copy,
  Flag,
  Gamepad2,
  Image as ImageIcon,
  Moon,
  Send,
  Share2,
  Smile,
  Square,
  Sun,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { CURATED_GALLERY, CURATED_GALLERY_MAP, QUICK_EMOJIS, REACTION_EMOJIS } from '../data/prompts';
import type {
  ChatMessage,
  ChatPhase,
  Language,
  LiveStats,
  MatchPayload,
  ReactionEmoji,
  Region,
  TicTacToeState,
} from '../types/chat';
import { ReportModal } from './ReportModal';
import { ShareSnippetModal } from './ShareSnippetModal';
import { SidePanel } from './SidePanel';

interface ChatViewProps {
  lang: Language;
  phase: ChatPhase;
  wsConnected: boolean;
  region: Region;
  selectedInterests: string[];
  inviteCode: string | null;
  priorityEndsAt: number | null;
  match: MatchPayload | null;
  messages: ChatMessage[];
  partnerTyping: boolean;
  game: TicTacToeState | null;
  stats: LiveStats;
  errorMessage: string | null;
  theme: 'light' | 'dark';
  soundEnabled: boolean;
  onToggleTheme: () => void;
  onToggleSound: () => void;
  onBackHome: () => void;
  onEndChat: () => void;
  onSendMessage: (text: string, isIcebreaker?: boolean, stickerId?: string) => void;
  onTypingChange: (isTyping: boolean) => void;
  onToggleReaction: (messageId: string, emoji: ReactionEmoji) => void;
  onNextStranger: () => void;
  onSwitchRegion: (region: Region) => void;
  onStartGame: () => void;
  onGameMove: (index: number) => void;
  onGameRematch: () => void;
  onSubmitReport: (reason: string, block: boolean) => void;
  onDismissError: () => void;
}

function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function formatTime(timestamp: number): string {
  return new Date(timestamp).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function SafeStickerImage({
  src,
  alt,
  label,
}: {
  src: string;
  alt: string;
  label: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div className="flex h-40 w-40 items-center justify-center rounded-xl bg-gradient-to-br from-violet-800 to-fuchsia-700 p-4 text-center text-sm font-semibold text-white">
        {label}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="h-44 w-44 rounded-xl object-cover sm:h-48 sm:w-48"
    />
  );
}

export function ChatView({
  lang,
  phase,
  wsConnected,
  region,
  selectedInterests,
  inviteCode,
  priorityEndsAt,
  match,
  messages,
  partnerTyping,
  game,
  stats,
  errorMessage,
  theme,
  soundEnabled,
  onToggleTheme,
  onToggleSound,
  onBackHome,
  onEndChat,
  onSendMessage,
  onTypingChange,
  onToggleReaction,
  onNextStranger,
  onSwitchRegion,
  onStartGame,
  onGameMove,
  onGameRematch,
  onSubmitReport,
  onDismissError,
}: ChatViewProps) {
  const [draft, setDraft] = useState('');
  const [confirmNext, setConfirmNext] = useState(false);
  const [sideOpen, setSideOpen] = useState(false);
  const [sideTab, setSideTab] = useState<'game' | 'prompts'>('game');
  const [pickerTab, setPickerTab] = useState<'gallery' | 'emoji' | null>(null);
  const [activeReactionMsgId, setActiveReactionMsgId] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [priorityRemaining, setPriorityRemaining] = useState(0);

  const endRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const confirmTimerRef = useRef<number | null>(null);
  const typingTimerRef = useRef<number | null>(null);
  const isTypingRef = useRef(false);

  const isConnected = phase === 'connected';
  const hasMessages = messages.some((m) => m.sender !== 'system');

  useEffect(() => {
    setElapsedSeconds(0);
    if (phase !== 'searching' && phase !== 'connected') {
      setPriorityRemaining(0);
      return;
    }

    const startTime = phase === 'connected' && match ? match.connectedAt : Date.now();
    const tick = () => {
      const now = Date.now();
      setElapsedSeconds(Math.max(0, Math.floor((now - startTime) / 1000)));
      if (phase === 'searching' && priorityEndsAt) {
        setPriorityRemaining(Math.max(0, Math.ceil((priorityEndsAt - now) / 1000)));
      } else {
        setPriorityRemaining(0);
      }
    };
    tick();
    const id = window.setInterval(tick, 250);
    return () => window.clearInterval(id);
  }, [phase, match, priorityEndsAt]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages.length, partnerTyping]);

  useEffect(() => {
    if (phase === 'connected') {
      setConfirmNext(false);
      inputRef.current?.focus();
    }
  }, [phase, match?.roomId]);

  useEffect(() => {
    if (phase !== 'connected' && isTypingRef.current) {
      isTypingRef.current = false;
      onTypingChange(false);
    }
  }, [phase, onTypingChange]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (reportOpen) {
        setReportOpen(false);
        return;
      }
      if (shareOpen) {
        setShareOpen(false);
        return;
      }
      if (pickerTab) {
        setPickerTab(null);
        return;
      }
      if (activeReactionMsgId) {
        setActiveReactionMsgId(null);
        return;
      }
      if (phase === 'connected') {
        if (confirmNext) {
          setConfirmNext(false);
          if (confirmTimerRef.current) window.clearTimeout(confirmTimerRef.current);
          onNextStranger();
        } else {
          setConfirmNext(true);
          if (confirmTimerRef.current) window.clearTimeout(confirmTimerRef.current);
          confirmTimerRef.current = window.setTimeout(() => setConfirmNext(false), 3000);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    phase,
    confirmNext,
    reportOpen,
    shareOpen,
    pickerTab,
    activeReactionMsgId,
    onNextStranger,
  ]);

  useEffect(() => {
    return () => {
      if (confirmTimerRef.current) window.clearTimeout(confirmTimerRef.current);
      if (typingTimerRef.current) window.clearTimeout(typingTimerRef.current);
    };
  }, []);

  const handleNextClick = () => {
    if (phase !== 'connected') {
      setConfirmNext(false);
      onNextStranger();
      return;
    }

    if (confirmNext) {
      setConfirmNext(false);
      if (confirmTimerRef.current) window.clearTimeout(confirmTimerRef.current);
      onNextStranger();
    } else {
      setConfirmNext(true);
      if (confirmTimerRef.current) window.clearTimeout(confirmTimerRef.current);
      confirmTimerRef.current = window.setTimeout(() => setConfirmNext(false), 3000);
    }
  };

  const handleDraftChange = (val: string) => {
    setDraft(val);
    if (!isConnected) return;

    if (val.trim().length > 0) {
      if (!isTypingRef.current) {
        isTypingRef.current = true;
        onTypingChange(true);
      }
      if (typingTimerRef.current) window.clearTimeout(typingTimerRef.current);
      typingTimerRef.current = window.setTimeout(() => {
        if (isTypingRef.current) {
          isTypingRef.current = false;
          onTypingChange(false);
        }
      }, 2200);
    } else if (isTypingRef.current) {
      isTypingRef.current = false;
      onTypingChange(false);
    }
  };

  const submitMessage = () => {
    const trimmed = draft.trim();
    if (!trimmed || !isConnected) return;
    onSendMessage(trimmed, false);
    setDraft('');
    setPickerTab(null);
    if (isTypingRef.current) {
      isTypingRef.current = false;
      onTypingChange(false);
    }
    if (typingTimerRef.current) window.clearTimeout(typingTimerRef.current);
    inputRef.current?.focus();
  };

  const handleSendSticker = (stickerId: string) => {
    if (!isConnected) return;
    onSendMessage('', false, stickerId);
    setPickerTab(null);
    inputRef.current?.focus();
  };

  const handleCopyInvite = async () => {
    const url = new URL(window.location.href);
    if (inviteCode) {
      url.searchParams.set('room', inviteCode);
    } else {
      url.searchParams.delete('room');
    }
    try {
      await navigator.clipboard.writeText(url.toString());
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // Clipboard may be restricted in sandbox
    }
  };

  const openPanel = (tab: 'game' | 'prompts') => {
    if (sideOpen && sideTab === tab) {
      setSideOpen(false);
    } else {
      setSideTab(tab);
      setSideOpen(true);
    }
  };

  const regionLabel =
    (match?.region ?? region) === 'bangladesh'
      ? lang === 'bn'
        ? 'শুধু বাংলাদেশ'
        : 'Only Bangladesh'
      : lang === 'bn'
        ? 'সারাবিশ্ব'
        : 'Worldwide';

  let headerTitle = 'AJaira ALAP';
  let headerMeta = lang === 'bn' ? `${stats.totalOnline} জন অনলাইন` : `${stats.totalOnline} online`;

  if (!wsConnected) {
    headerTitle = lang === 'bn' ? 'পুনরায় সংযুক্ত হচ্ছে…' : 'Reconnecting…';
    headerMeta = lang === 'bn' ? 'সংযোগ ফিরিয়ে আনা হচ্ছে' : 'Restoring connection';
  } else if (phase === 'searching') {
    headerTitle = inviteCode
      ? `${lang === 'bn' ? 'ইনভাইট রুম' : 'Invite room'} · ${inviteCode}`
      : lang === 'bn'
        ? 'নতুন অচেনা বন্ধু খোঁজা হচ্ছে…'
        : 'Finding a stranger…';
    headerMeta = `${regionLabel} · ${formatDuration(elapsedSeconds)}`;
  } else if (phase === 'connected') {
    headerTitle = lang === 'bn' ? 'অপরিচিত বন্ধু' : 'Stranger';
    headerMeta = `${regionLabel} · ${formatDuration(elapsedSeconds)}`;
  } else if (phase === 'partner_left') {
    headerTitle = lang === 'bn' ? 'আলাপ শেষ হয়েছে' : 'Chat ended';
    headerMeta = lang === 'bn' ? 'নতুন কারও সঙ্গে শুরু করুন' : 'Ready for a new stranger';
  } else if (phase === 'disconnected') {
    headerTitle = lang === 'bn' ? 'সংযোগ বিচ্ছিন্ন' : 'Disconnected';
    headerMeta = lang === 'bn' ? `${stats.totalOnline} জন অনলাইন` : `${stats.totalOnline} online`;
  }

  return (
    <div className="flex h-[100dvh] flex-col bg-[#F8F7FC] text-[#171226] dark:bg-[#0E0A18] dark:text-[#F4F1FA]">
      {/* Slim Header */}
      <header className="flex h-14 shrink-0 items-center justify-between gap-2 border-b border-[#171226]/10 bg-white px-3 sm:px-5 dark:border-[#F4F1FA]/10 dark:bg-[#140E24]">
        <div className="flex min-w-0 items-center gap-2">
          <button
            type="button"
            onClick={onBackHome}
            aria-label={lang === 'bn' ? 'চ্যাট ছেড়ে হোমে ফিরে যান' : 'Leave chat and return home'}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[#524B68] hover:bg-violet-50 hover:text-[#171226] dark:text-[#AEA5C6] dark:hover:bg-[#221938] dark:hover:text-white cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>

          <div className="min-w-0">
            <h1 className="truncate font-display text-sm font-bold leading-tight text-[#171226] sm:text-base dark:text-[#F4F1FA]">
              {headerTitle}
            </h1>
            <p className="truncate font-mono text-[11px] leading-tight text-[#655D7A] tabular-nums dark:text-[#9A90B3]">
              {headerMeta}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={() => openPanel(game?.active ? 'game' : 'prompts')}
            aria-label={lang === 'bn' ? 'গেম ও প্রশ্ন খুলুন' : 'Open games and icebreakers'}
            className={`inline-flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
              sideOpen || game?.active
                ? 'bg-violet-700/12 text-violet-800 dark:bg-fuchsia-500/20 dark:text-fuchsia-200'
                : 'text-[#524B68] hover:bg-violet-50 hover:text-[#171226] dark:text-[#AEA5C6] dark:hover:bg-[#221938] dark:hover:text-white'
            }`}
          >
            <Gamepad2 className="h-4 w-4" />
            <span className="hidden sm:inline">
              {lang === 'bn' ? 'গেম ও প্রশ্ন' : 'Play & Prompts'}
            </span>
          </button>

          {hasMessages && (
            <button
              type="button"
              onClick={() => setShareOpen(true)}
              aria-label={lang === 'bn' ? 'চ্যাটের অংশ শেয়ার করুন' : 'Share snippet'}
              className="flex h-9 w-9 items-center justify-center rounded-lg text-[#524B68] hover:bg-violet-50 hover:text-[#171226] dark:text-[#AEA5C6] dark:hover:bg-[#221938] dark:hover:text-white cursor-pointer"
            >
              <Share2 className="h-4 w-4" />
            </button>
          )}

          <button
            type="button"
            onClick={onToggleSound}
            aria-label={
              lang === 'bn'
                ? soundEnabled
                  ? 'শব্দ বন্ধ করুন'
                  : 'শব্দ চালু করুন'
                : soundEnabled
                  ? 'Mute sound cues'
                  : 'Enable sound cues'
            }
            className="flex h-9 w-9 items-center justify-center rounded-lg text-[#524B68] hover:bg-violet-50 hover:text-[#171226] dark:text-[#AEA5C6] dark:hover:bg-[#221938] dark:hover:text-white cursor-pointer"
          >
            {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={
              lang === 'bn'
                ? theme === 'dark'
                  ? 'লাইট মোডে যান'
                  : 'ডার্ক মোডে যান'
                : `Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`
            }
            className="flex h-9 w-9 items-center justify-center rounded-lg text-[#524B68] hover:bg-violet-50 hover:text-[#171226] dark:text-[#AEA5C6] dark:hover:bg-[#221938] dark:hover:text-white cursor-pointer"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          {isConnected && (
            <>
              <button
                type="button"
                onClick={onEndChat}
                aria-label={lang === 'bn' ? 'চ্যাট শেষ করুন' : 'End chat'}
                title={lang === 'bn' ? 'চ্যাট শেষ করুন' : 'End chat'}
                className="flex h-9 w-9 items-center justify-center rounded-lg text-[#524B68] hover:bg-amber-50 hover:text-amber-700 dark:text-[#AEA5C6] dark:hover:bg-amber-500/15 dark:hover:text-amber-300 cursor-pointer"
              >
                <Square className="h-3.5 w-3.5 fill-current" />
              </button>
              <button
                type="button"
                onClick={() => setReportOpen(true)}
                aria-label={lang === 'bn' ? 'রিপোর্ট ও ব্লক করুন' : 'Report and block stranger'}
                className="flex h-9 w-9 items-center justify-center rounded-lg text-[#524B68] hover:bg-rose-50 hover:text-rose-600 dark:text-[#AEA5C6] dark:hover:bg-rose-500/15 dark:hover:text-rose-400 cursor-pointer"
              >
                <Flag className="h-4 w-4" />
              </button>
            </>
          )}
        </div>
      </header>

      {/* Main Split */}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        <div className="flex min-w-0 flex-1 flex-col">
          {errorMessage && (
            <div className="flex items-center justify-between gap-3 border-b border-rose-500/20 bg-rose-50 px-4 py-2 text-xs text-rose-700 dark:bg-rose-950/50 dark:text-rose-200">
              <span>{errorMessage}</span>
              <button
                type="button"
                onClick={onDismissError}
                className="font-semibold underline cursor-pointer shrink-0"
              >
                {lang === 'bn' ? 'বন্ধ করুন' : 'Dismiss'}
              </button>
            </div>
          )}

          {/* Scrollable Message Area */}
          <div className="chat-scroll flex-1 overflow-y-auto px-4 py-6 sm:px-6">
            <div className="mx-auto flex w-full max-w-2xl flex-col">
              {/* Finding Stranger Screen */}
              {phase === 'searching' && (
                <div className="flex min-h-[62vh] flex-col items-center justify-center text-center">
                  <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl border border-violet-600/20 bg-white shadow-xs dark:border-fuchsia-400/20 dark:bg-[#171127]">
                    <div className="h-6 w-6 animate-spin rounded-full border-2 border-violet-600/25 border-t-violet-700 dark:border-fuchsia-400/25 dark:border-t-fuchsia-400" />
                  </div>

                  <h2 className="font-display text-2xl font-bold tracking-tight text-[#171226] dark:text-[#F4F1FA]">
                    {inviteCode
                      ? lang === 'bn'
                        ? `রুম ${inviteCode}-এ বন্ধুর অপেক্ষায়`
                        : `Waiting for friend in room ${inviteCode}`
                      : lang === 'bn'
                        ? 'নতুন অচেনা বন্ধু খোঁজা হচ্ছে…'
                        : 'Finding a stranger…'}
                  </h2>

                  {!inviteCode && (
                    <p className="mt-2.5 text-sm font-medium text-violet-700 dark:text-fuchsia-300">
                      {priorityRemaining > 0
                        ? lang === 'bn'
                          ? `বিপরীত Gender অগ্রাধিকার চলছে · ${priorityRemaining} সেকেন্ড বাকি`
                          : `Prioritizing opposite gender · ${priorityRemaining}s left`
                        : lang === 'bn'
                          ? 'এখন যেকোনো অপেক্ষমাণ ব্যবহারকারীর সঙ্গে ম্যাচ খোঁজা হচ্ছে'
                          : 'Searching across everyone waiting online'}
                    </p>
                  )}

                  <p className="mt-2 max-w-md text-xs leading-relaxed text-[#655D7A] dark:text-[#9A90B3]">
                    {inviteCode
                      ? lang === 'bn'
                        ? 'নিচের ইনভাইট লিংকটি কপি করে বন্ধুকে পাঠান অথবা আরেকটি ব্রাউজার ট্যাবে খুলুন।'
                        : 'Share the invite link below or open it in another browser tab to connect immediately.'
                      : lang === 'bn'
                        ? 'কেউ অনলাইনে এলেই সঙ্গে সঙ্গে সংযুক্ত হবেন। পরীক্ষা করতে চাইলে লিংকটি আরেকটি ট্যাবে খুলুন।'
                        : 'You will connect automatically as soon as someone joins. Open this link in a second browser tab to test live matching.'}
                  </p>

                  <p className="mt-4 font-mono text-xs text-[#655D7A] tabular-nums dark:text-[#9A90B3]">
                    {lang === 'bn'
                      ? `${stats.totalOnline} জন অনলাইন · ${stats.waitingMale} ছেলে অপেক্ষায় · ${stats.waitingFemale} মেয়ে অপেক্ষায় · ${formatDuration(elapsedSeconds)}`
                      : `${stats.totalOnline} online · ${stats.waitingMale} M waiting · ${stats.waitingFemale} F waiting · ${formatDuration(elapsedSeconds)}`}
                  </p>

                  {selectedInterests.length > 0 && !inviteCode && (
                    <p className="mt-2 text-xs text-violet-700 dark:text-fuchsia-300">
                      {lang === 'bn' ? 'আগ্রহ' : 'Topics'}: {selectedInterests.join(', ')}
                    </p>
                  )}

                  <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={handleCopyInvite}
                      className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[#171226]/14 bg-white px-4 py-2 text-xs font-semibold text-[#171226] hover:bg-violet-50 dark:border-[#F4F1FA]/14 dark:bg-[#19122B] dark:text-[#F4F1FA] dark:hover:bg-[#23193B] cursor-pointer whitespace-nowrap"
                    >
                      {copiedLink ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-violet-700 dark:text-fuchsia-400" />
                          <span>{lang === 'bn' ? 'কপি হয়েছে' : 'Link copied'}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          <span>{lang === 'bn' ? 'লিংক কপি করুন' : 'Copy invite link'}</span>
                        </>
                      )}
                    </button>

                    {!inviteCode && region === 'bangladesh' && (
                      <button
                        type="button"
                        onClick={() => onSwitchRegion('worldwide')}
                        className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-gradient-to-r from-violet-700 to-fuchsia-600 px-4 py-2 text-xs font-semibold text-white cursor-pointer whitespace-nowrap"
                      >
                        {lang === 'bn' ? 'সারাবিশ্বে খুঁজুন' : 'Switch to Worldwide'}
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={onBackHome}
                      className="inline-flex min-h-[42px] items-center rounded-xl px-4 py-2 text-xs font-medium text-[#655D7A] hover:text-[#171226] dark:text-[#9A90B3] dark:hover:text-white cursor-pointer whitespace-nowrap"
                    >
                      {lang === 'bn' ? 'বাতিল করুন' : 'Cancel'}
                    </button>
                  </div>
                </div>
              )}

              {/* Connected / Ended Messages */}
              {phase !== 'searching' && (
                <div className="space-y-3">
                  {match && (
                    <div className="mb-5 border-b border-[#171226]/10 pb-4 text-center dark:border-[#F4F1FA]/10">
                      <p className="text-xs font-semibold text-[#3E3752] dark:text-[#D1C9E5]">
                        {match.isInvite
                          ? lang === 'bn'
                            ? 'আপনি প্রাইভেট ইনভাইট রুমে যুক্ত হয়েছেন।'
                            : 'Connected in your private invite room.'
                          : lang === 'bn'
                            ? `অচেনা একজন মানুষের সঙ্গে যুক্ত হয়েছেন · ${regionLabel}`
                            : `Connected with a stranger · ${regionLabel}`}
                      </p>
                      {match.sharedInterests.length > 0 && (
                        <p className="mt-1 text-xs text-violet-700 dark:text-fuchsia-300">
                          {lang === 'bn' ? 'মিল থাকা আগ্রহ' : 'Shared interests'}:{' '}
                          {match.sharedInterests.join(', ')}
                        </p>
                      )}
                      <p className="mt-1 text-[11px] text-[#6F6785] dark:text-[#8E84A6]">
                        {lang === 'bn'
                          ? 'চ্যাট শেষ হলেই সব বার্তা মুছে যাবে। ভদ্রভাবে কথা বলুন।'
                          : 'Messages vanish when either side leaves. Be kind.'}
                      </p>
                    </div>
                  )}

                  {messages.map((msg) => {
                    if (msg.sender === 'system') {
                      return (
                        <p
                          key={msg.id}
                          className="py-1.5 text-center text-xs text-[#655D7A] dark:text-[#9A90B3]"
                        >
                          {msg.text}
                        </p>
                      );
                    }

                    const isMe = msg.sender === 'me';
                    const reactionEntries = Object.entries(msg.reactions).filter(
                      ([, users]) => users.length > 0,
                    );
                    const pickerOpen = activeReactionMsgId === msg.id;
                    const sticker = msg.stickerId ? CURATED_GALLERY_MAP.get(msg.stickerId) : undefined;

                    return (
                      <div
                        key={msg.id}
                        className={`group flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                      >
                        <div
                          className={`flex max-w-[84%] items-end gap-2 sm:max-w-[74%] ${
                            isMe ? 'flex-row-reverse' : 'flex-row'
                          }`}
                        >
                          {sticker ? (
                            <div
                              onClick={() => setActiveReactionMsgId(pickerOpen ? null : msg.id)}
                              className={`overflow-hidden rounded-2xl border p-1.5 transition-colors cursor-pointer ${
                                isMe
                                  ? 'border-violet-600/35 bg-violet-700/10 dark:border-fuchsia-400/35 dark:bg-fuchsia-500/15'
                                  : 'border-[#171226]/10 bg-white dark:border-[#F4F1FA]/10 dark:bg-[#1B142B]'
                              }`}
                            >
                              <SafeStickerImage
                                src={sticker.src}
                                alt={sticker.alt}
                                label={lang === 'bn' ? sticker.labelBn : sticker.labelEn}
                              />
                              <p className="pt-1.5 pb-0.5 text-center text-xs font-medium text-[#3E3752] dark:text-[#E5DEF5]">
                                {lang === 'bn' ? sticker.labelBn : sticker.labelEn}
                              </p>
                            </div>
                          ) : (
                            <div
                              onClick={() => setActiveReactionMsgId(pickerOpen ? null : msg.id)}
                              className={`relative rounded-2xl px-4 py-2.5 text-[15px] leading-relaxed cursor-pointer ${
                                isMe
                                  ? 'rounded-br-md bg-gradient-to-r from-violet-700 to-fuchsia-600 text-white'
                                  : 'rounded-bl-md border border-[#171226]/8 bg-white text-[#171226] dark:border-[#F4F1FA]/10 dark:bg-[#1B142B] dark:text-[#F4F1FA]'
                              }`}
                            >
                              {msg.isIcebreaker && (
                                <span
                                  className={`mb-1 block text-[10px] font-medium ${
                                    isMe ? 'text-white/80' : 'text-violet-700 dark:text-fuchsia-300'
                                  }`}
                                >
                                  {lang === 'bn' ? 'আইসব্রেকার' : 'Icebreaker'}
                                </span>
                              )}
                              <p className="whitespace-pre-wrap break-words">{msg.text}</p>
                            </div>
                          )}

                          <span className="pb-1 font-mono text-[10px] text-[#7D7496] tabular-nums opacity-0 transition-opacity group-hover:opacity-100 dark:text-[#786E91]">
                            {formatTime(msg.timestamp)}
                          </span>
                        </div>

                        {pickerOpen && isConnected && (
                          <div
                            className={`mt-1.5 flex items-center gap-1 rounded-xl border border-[#171226]/12 bg-white px-2 py-1 shadow-sm dark:border-[#F4F1FA]/12 dark:bg-[#1D1630] ${
                              isMe ? 'mr-1' : 'ml-1'
                            }`}
                          >
                            {REACTION_EMOJIS.map((emoji) => (
                              <button
                                key={emoji}
                                type="button"
                                onClick={() => {
                                  onToggleReaction(msg.id, emoji);
                                  setActiveReactionMsgId(null);
                                }}
                                className="flex h-7 w-7 items-center justify-center rounded-md text-base transition-transform hover:scale-115 hover:bg-violet-50 dark:hover:bg-[#2A2044] cursor-pointer"
                              >
                                {emoji}
                              </button>
                            ))}
                          </div>
                        )}

                        {reactionEntries.length > 0 && (
                          <div
                            className={`mt-1 flex flex-wrap items-center gap-1 ${
                              isMe ? 'justify-end' : 'justify-start'
                            }`}
                          >
                            {reactionEntries.map(([emoji, users]) => {
                              const reactedByMe = users.includes('me');
                              return (
                                <button
                                  key={emoji}
                                  type="button"
                                  disabled={!isConnected}
                                  onClick={() => onToggleReaction(msg.id, emoji as ReactionEmoji)}
                                  className={`inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-xs transition-colors cursor-pointer disabled:cursor-default ${
                                    reactedByMe
                                      ? 'border-violet-500/40 bg-violet-600/10 text-violet-800 dark:border-fuchsia-400/40 dark:bg-fuchsia-500/15 dark:text-fuchsia-200'
                                      : 'border-[#171226]/10 bg-white text-[#524B68] dark:border-[#F4F1FA]/10 dark:bg-[#1B142B] dark:text-[#CFC6E5]'
                                  }`}
                                >
                                  <span>{emoji}</span>
                                  {users.length > 1 && (
                                    <span className="font-mono text-[10px] tabular-nums">
                                      {users.length}
                                    </span>
                                  )}
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}

                  {isConnected && partnerTyping && (
                    <div className="pt-1 text-xs text-[#655D7A] dark:text-[#9A90B3]">
                      {lang === 'bn' ? 'অপরিচিত বন্ধু লিখছেন…' : 'Stranger is typing…'}
                    </div>
                  )}

                  {phase === 'partner_left' && (
                    <div className="mt-6 rounded-xl border border-[#171226]/10 bg-white p-5 text-center dark:border-[#F4F1FA]/10 dark:bg-[#161024]">
                      <p className="text-sm font-semibold text-[#171226] dark:text-[#F4F1FA]">
                        {lang === 'bn' ? 'এই কথোপকথনটি শেষ হয়েছে।' : 'This conversation has ended.'}
                      </p>
                      <p className="mt-1 text-xs text-[#655D7A] dark:text-[#9A90B3]">
                        {lang === 'bn'
                          ? 'নতুন চ্যাট শুরু করলে আগের সব বার্তা মুছে যাবে।'
                          : 'Messages clear as soon as you start a new chat.'}
                      </p>
                      <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
                        <button
                          type="button"
                          onClick={onNextStranger}
                          className="rounded-lg bg-gradient-to-r from-violet-700 to-fuchsia-600 px-5 py-2 text-xs font-semibold text-white cursor-pointer"
                        >
                          {lang === 'bn' ? 'নতুন বন্ধু খুঁজুন' : 'Next Stranger'}
                        </button>
                        {hasMessages && (
                          <button
                            type="button"
                            onClick={() => setShareOpen(true)}
                            className="rounded-lg border border-[#171226]/14 px-4 py-2 text-xs font-medium hover:bg-violet-50 dark:border-[#F4F1FA]/14 dark:hover:bg-[#221938] cursor-pointer"
                          >
                            {lang === 'bn' ? 'অংশ শেয়ার করুন' : 'Share snippet'}
                          </button>
                        )}
                      </div>
                    </div>
                  )}

                  <div ref={endRef} />
                </div>
              )}
            </div>
          </div>

          {/* Bottom Composer with Curated Image Gallery + Emoji Picker */}
          {phase !== 'searching' && (
            <div className="shrink-0 border-t border-[#171226]/10 bg-white px-3 py-3 sm:px-5 dark:border-[#F4F1FA]/10 dark:bg-[#140E24]">
              <div className="relative mx-auto flex max-w-2xl items-end gap-2">
                {pickerTab && (
                  <div className="absolute right-0 bottom-14 z-20 w-[min(340px,calc(100vw-24px))] rounded-2xl border border-[#171226]/12 bg-white p-3 shadow-xl dark:border-[#F4F1FA]/12 dark:bg-[#1A132B]">
                    <div className="mb-3 flex items-center justify-between border-b border-[#171226]/8 pb-2 dark:border-[#F4F1FA]/10">
                      <div className="flex items-center gap-1 rounded-lg bg-[#ECE7F6] p-0.5 dark:bg-[#251C3A]">
                        <button
                          type="button"
                          onClick={() => setPickerTab('gallery')}
                          className={`rounded-md px-3 py-1 text-xs font-semibold cursor-pointer ${
                            pickerTab === 'gallery'
                              ? 'bg-white text-[#171226] shadow-xs dark:bg-[#352852] dark:text-white'
                              : 'text-[#524B68] dark:text-[#AEA5C6]'
                          }`}
                        >
                          {lang === 'bn' ? 'ছবির গ্যালারি' : 'Image Gallery'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setPickerTab('emoji')}
                          className={`rounded-md px-3 py-1 text-xs font-semibold cursor-pointer ${
                            pickerTab === 'emoji'
                              ? 'bg-white text-[#171226] shadow-xs dark:bg-[#352852] dark:text-white'
                              : 'text-[#524B68] dark:text-[#AEA5C6]'
                          }`}
                        >
                          {lang === 'bn' ? 'ইমোজি' : 'Emoji'}
                        </button>
                      </div>
                      <span className="text-[10px] text-[#6F6785] dark:text-[#8E84A6]">
                        {lang === 'bn' ? 'পাঠাতে চাপ দিন' : 'Tap to send'}
                      </span>
                    </div>

                    {pickerTab === 'gallery' ? (
                      <div>
                        <p className="mb-2.5 text-[11px] leading-snug text-[#655D7A] dark:text-[#9A90B3]">
                          {lang === 'bn'
                            ? 'ডিভাইসের ব্যক্তিগত গ্যালারি ছাড়াই পূর্বনির্ধারিত ছবি নিরাপদে পাঠান।'
                            : 'Send curated images safely without accessing your device gallery.'}
                        </p>
                        <div className="grid grid-cols-3 gap-2">
                          {CURATED_GALLERY.map((item) => (
                            <button
                              key={item.id}
                              type="button"
                              disabled={!isConnected}
                              onClick={() => handleSendSticker(item.id)}
                              className="group flex flex-col overflow-hidden rounded-xl border border-[#171226]/10 bg-[#F8F7FC] p-1 text-center transition-all hover:border-violet-500/60 hover:bg-violet-50/60 disabled:opacity-45 dark:border-[#F4F1FA]/10 dark:bg-[#221A36] dark:hover:border-fuchsia-400/50 dark:hover:bg-[#2A2042] cursor-pointer"
                            >
                              <img
                                src={item.src}
                                alt={item.alt}
                                referrerPolicy="no-referrer"
                                className="aspect-square w-full rounded-lg object-cover transition-transform group-hover:scale-[1.03]"
                              />
                              <span className="truncate py-1 text-[11px] font-medium text-[#171226] dark:text-[#E8E2F7]">
                                {lang === 'bn' ? item.labelBn : item.labelEn}
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div className="grid grid-cols-6 gap-1">
                        {QUICK_EMOJIS.map((emoji) => (
                          <button
                            key={emoji}
                            type="button"
                            onClick={() => {
                              handleDraftChange(`${draft}${emoji}`);
                              setPickerTab(null);
                              inputRef.current?.focus();
                            }}
                            className="flex h-10 w-10 items-center justify-center rounded-lg text-xl hover:bg-violet-50 dark:hover:bg-[#2A2044] cursor-pointer"
                          >
                            {emoji}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleNextClick}
                  className={`flex h-11 shrink-0 items-center justify-center rounded-xl border px-3.5 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer sm:px-4 ${
                    phase !== 'connected'
                      ? 'border-transparent bg-gradient-to-r from-violet-700 to-fuchsia-600 text-white'
                      : confirmNext
                        ? 'border-amber-600 bg-amber-600 text-white hover:bg-amber-700'
                        : 'border-[#171226]/14 bg-[#F8F7FC] text-[#171226] hover:bg-violet-50 dark:border-[#F4F1FA]/14 dark:bg-[#1D1630] dark:text-[#F4F1FA] dark:hover:bg-[#271F3F]'
                  }`}
                >
                  {phase !== 'connected'
                    ? lang === 'bn'
                      ? 'নতুন চ্যাট'
                      : 'New Chat'
                    : confirmNext
                      ? lang === 'bn'
                        ? 'নিশ্চিত?'
                        : 'Sure?'
                      : lang === 'bn'
                        ? 'পরবর্তী'
                        : 'Next'}
                </button>

                <div className="flex min-w-0 flex-1 items-end rounded-xl border border-[#171226]/14 bg-[#F8F7FC] px-2.5 py-1.5 transition-colors focus-within:border-violet-600 dark:border-[#F4F1FA]/14 dark:bg-[#1D1630] dark:focus-within:border-fuchsia-400">
                  <textarea
                    ref={inputRef}
                    rows={1}
                    maxLength={1000}
                    disabled={!isConnected}
                    value={draft}
                    onChange={(e) => handleDraftChange(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        submitMessage();
                      }
                    }}
                    placeholder={
                      isConnected
                        ? lang === 'bn'
                          ? 'বাংলা বা English-এ বার্তা লিখুন…'
                          : 'Type a message in বাংলা or English…'
                        : lang === 'bn'
                          ? 'বার্তা পাঠাতে নতুন চ্যাট শুরু করুন'
                          : 'Start a new chat to message'
                    }
                    className="max-h-28 min-h-[30px] w-full resize-none bg-transparent px-1 py-1 text-[15px] leading-snug text-[#171226] placeholder-[#7D7496] outline-none disabled:cursor-not-allowed disabled:opacity-60 dark:text-[#F4F1FA] dark:placeholder-[#887EA3]"
                  />

                  <button
                    type="button"
                    disabled={!isConnected}
                    onClick={() => setPickerTab(pickerTab === 'gallery' ? null : 'gallery')}
                    aria-label={lang === 'bn' ? 'ছবির গ্যালারি খুলুন' : 'Open curated image gallery'}
                    title={lang === 'bn' ? 'ছবির গ্যালারি' : 'Curated gallery'}
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors disabled:opacity-40 cursor-pointer ${
                      pickerTab === 'gallery'
                        ? 'bg-violet-600/15 text-violet-700 dark:bg-fuchsia-500/20 dark:text-fuchsia-300'
                        : 'text-[#655D7A] hover:bg-violet-100 hover:text-[#171226] dark:text-[#9A90B3] dark:hover:bg-[#2A2044] dark:hover:text-white'
                    }`}
                  >
                    <ImageIcon className="h-4 w-4" />
                  </button>

                  <button
                    type="button"
                    disabled={!isConnected}
                    onClick={() => setPickerTab(pickerTab === 'emoji' ? null : 'emoji')}
                    aria-label={lang === 'bn' ? 'ইমোজি খুলুন' : 'Open emoji picker'}
                    title={lang === 'bn' ? 'ইমোজি' : 'Emoji'}
                    className={`ml-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors disabled:opacity-40 cursor-pointer ${
                      pickerTab === 'emoji'
                        ? 'bg-violet-600/15 text-violet-700 dark:bg-fuchsia-500/20 dark:text-fuchsia-300'
                        : 'text-[#655D7A] hover:bg-violet-100 hover:text-[#171226] dark:text-[#9A90B3] dark:hover:bg-[#2A2044] dark:hover:text-white'
                    }`}
                  >
                    <Smile className="h-4 w-4" />
                  </button>
                </div>

                <button
                  type="button"
                  disabled={!isConnected || draft.trim().length === 0}
                  onClick={submitMessage}
                  aria-label={lang === 'bn' ? 'বার্তা পাঠান' : 'Send message'}
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-r from-violet-700 to-fuchsia-600 text-white transition-opacity hover:opacity-92 disabled:cursor-not-allowed disabled:opacity-35 cursor-pointer"
                >
                  <Send className="h-4 w-4" />
                </button>
              </div>

              <div className="mx-auto mt-1.5 hidden max-w-2xl items-center justify-between px-1 text-[11px] text-[#7D7496] sm:flex dark:text-[#786E91]">
                <span>
                  {lang === 'bn'
                    ? 'পাঠাতে Enter চাপুন · নতুন লাইনের জন্য Shift+Enter'
                    : 'Enter to send · Shift+Enter for new line'}
                </span>
                <span>
                  {lang === 'bn'
                    ? 'পরবর্তী বন্ধুর জন্য দুবার Esc চাপুন'
                    : 'Esc twice for Next Stranger'}
                </span>
              </div>
            </div>
          )}
        </div>

        <SidePanel
          key={`${sideTab}-${lang}`}
          lang={lang}
          open={sideOpen}
          initialTab={sideTab}
          game={game}
          connected={isConnected}
          onClose={() => setSideOpen(false)}
          onStartGame={onStartGame}
          onMove={onGameMove}
          onRematch={onGameRematch}
          onSendPrompt={(text) => onSendMessage(text, true)}
        />
      </div>

      <ReportModal
        open={reportOpen}
        lang={lang}
        onClose={() => setReportOpen(false)}
        onSubmit={(reason, block) => {
          onSubmitReport(reason, block);
          setReportOpen(false);
        }}
      />

      <ShareSnippetModal
        open={shareOpen}
        lang={lang}
        messages={messages}
        region={match?.region ?? region}
        onClose={() => setShareOpen(false)}
      />
    </div>
  );
}
