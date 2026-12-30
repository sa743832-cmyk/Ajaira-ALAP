import { useCallback, useEffect, useRef, useState } from 'react';
import { AdminDashboard } from './components/AdminDashboard';
import { ChatView } from './components/ChatView';
import { GenderSelectView } from './components/GenderSelectView';
import { InfoPages } from './components/InfoPages';
import { LandingPage } from './components/LandingPage';
import type {
  ChatMessage,
  ChatPhase,
  Gender,
  Language,
  LiveStats,
  MatchPayload,
  PageView,
  ReactionEmoji,
  Region,
  ServerEvent,
  TicTacToeState,
} from './types/chat';
import {
  callSupabaseEndChat,
  ensureSupabaseAnonymousSession,
  isSupabaseConfigured,
  sendSupabaseHeartbeat,
} from './lib/supabase';
import { playTone } from './utils/sound';

function generateInviteCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < 6; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

const INITIAL_STATS: LiveStats = {
  totalOnline: 0,
  maleOnline: 0,
  femaleOnline: 0,
  waitingMale: 0,
  waitingFemale: 0,
  activeChats: 0,
};

export default function App() {
  const [view, setView] = useState<PageView>('landing');
  const [lang, setLang] = useState<Language>(() => {
    if (typeof window === 'undefined') return 'bn';
    const saved = window.localStorage.getItem('ajaira-lang');
    return saved === 'en' ? 'en' : 'bn';
  });
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window === 'undefined') return 'light';
    const saved = window.localStorage.getItem('ajaira-theme');
    if (saved === 'light' || saved === 'dark') return saved;
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    return window.localStorage.getItem('ajaira-sound') !== 'off';
  });

  const [region, setRegion] = useState<Region>('bangladesh');
  const [gender, setGender] = useState<Gender | null>(null);
  const [ageConfirmed, setAgeConfirmed] = useState(false);
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);

  const [wsConnected, setWsConnected] = useState(false);
  const [stats, setStats] = useState<LiveStats>(INITIAL_STATS);
  const [phase, setPhase] = useState<ChatPhase>('idle');
  const [inviteCode, setInviteCode] = useState<string | null>(null);
  const [priorityEndsAt, setPriorityEndsAt] = useState<number | null>(null);
  const [match, setMatch] = useState<MatchPayload | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [partnerTyping, setPartnerTyping] = useState(false);
  const [game, setGame] = useState<TicTacToeState | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimerRef = useRef<number | null>(null);
  const pendingJoinRef = useRef<{
    region: Region;
    gender: Gender | null;
    ageConfirmed: boolean;
    interests: string[];
    inviteCode: string | null;
  } | null>(null);
  const soundEnabledRef = useRef(soundEnabled);

  useEffect(() => {
    window.localStorage.setItem('ajaira-lang', lang);
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
    window.localStorage.setItem('ajaira-sound', soundEnabled ? 'on' : 'off');
  }, [soundEnabled]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
    window.localStorage.setItem('ajaira-theme', theme);
  }, [theme]);

  const sendEvent = useCallback((payload: Record<string, unknown>) => {
    const ws = wsRef.current;
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(payload));
      return true;
    }
    return false;
  }, []);

  const handleServerEvent = useCallback((event: ServerEvent) => {
    if (event.type === 'welcome' || event.type === 'stats') {
      setStats(event.stats);
      return;
    }

    if (event.type === 'queue:joined') {
      setPhase('searching');
      setInviteCode(event.inviteCode);
      setPriorityEndsAt(event.priorityEndsAt);
      setMatch(null);
      setMessages([]);
      setPartnerTyping(false);
      setGame(null);
      return;
    }

    if (event.type === 'queue:priority_expired') {
      setPriorityEndsAt(null);
      return;
    }

    if (event.type === 'queue:left') {
      setPhase('idle');
      setInviteCode(null);
      setPriorityEndsAt(null);
      setPartnerTyping(false);
      return;
    }

    if (event.type === 'matched') {
      setPhase('connected');
      setMatch(event.payload);
      setInviteCode(null);
      setPriorityEndsAt(null);
      setMessages([]);
      setPartnerTyping(false);
      setGame(null);
      setErrorMessage(null);
      if (soundEnabledRef.current) {
        playTone('match');
      }
      return;
    }

    if (event.type === 'message:new') {
      const incoming = event.message;
      setMessages((prev) => {
        if (prev.some((m) => m.id === incoming.id)) return prev;
        return [
          ...prev,
          {
            id: incoming.id,
            sender: incoming.from,
            text: incoming.text,
            stickerId: incoming.stickerId,
            timestamp: incoming.timestamp,
            reactions: {},
            isIcebreaker: incoming.isIcebreaker,
          },
        ];
      });
      if (incoming.from === 'stranger') {
        setPartnerTyping(false);
        if (soundEnabledRef.current) {
          playTone('message');
        }
      }
      return;
    }

    if (event.type === 'system:notice') {
      const noticeId = `sys-${event.timestamp}-${Math.random().toString(36).slice(2, 7)}`;
      setMessages((prev) => [
        ...prev,
        {
          id: noticeId,
          sender: 'system',
          text: event.text,
          timestamp: event.timestamp,
          reactions: {},
        },
      ]);
      return;
    }

    if (event.type === 'reaction:update') {
      setMessages((prev) =>
        prev.map((msg) => {
          if (msg.id !== event.messageId) return msg;
          const current = msg.reactions[event.emoji] || [];
          const nextSet = new Set<'me' | 'stranger'>(current);
          if (event.active) nextSet.add(event.from);
          else nextSet.delete(event.from);
          return {
            ...msg,
            reactions: {
              ...msg.reactions,
              [event.emoji]: Array.from(nextSet),
            },
          };
        }),
      );
      return;
    }

    if (event.type === 'typing:state') {
      setPartnerTyping(event.isTyping);
      return;
    }

    if (event.type === 'partner:left') {
      setPhase('partner_left');
      setPartnerTyping(false);
      setMessages((prev) => [
        ...prev,
        {
          id: `sys-left-${Date.now()}`,
          sender: 'system',
          text:
            event.reason === 'ended'
              ? 'Stranger ended the conversation.'
              : event.reason === 'reported' || event.reason === 'banned'
                ? 'Conversation closed.'
                : 'Stranger left for a new chat.',
          timestamp: Date.now(),
          reactions: {},
        },
      ]);
      return;
    }

    if (event.type === 'game:state') {
      setGame((prev) => {
        if (event.game && prev && soundEnabledRef.current) {
          const prevFilled = prev.board.filter(Boolean).length;
          const nextFilled = event.game.board.filter(Boolean).length;
          if (nextFilled > prevFilled) playTone('game');
        }
        return event.game;
      });
      return;
    }

    if (event.type === 'report:confirmed') {
      if (event.blocked) {
        setPhase('partner_left');
        setPartnerTyping(false);
        setMessages((prev) => [
          ...prev,
          {
            id: `sys-report-${Date.now()}`,
            sender: 'system',
            text: 'Report submitted and user blocked for this session.',
            timestamp: Date.now(),
            reactions: {},
          },
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            id: `sys-report-${Date.now()}`,
            sender: 'system',
            text: 'Report submitted. Thank you for helping keep chats safe.',
            timestamp: Date.now(),
            reactions: {},
          },
        ]);
      }
      return;
    }

    if (event.type === 'banned') {
      setErrorMessage(event.message);
      setPhase('disconnected');
      setPartnerTyping(false);
      return;
    }

    if (event.type === 'error') {
      setErrorMessage(event.message);
    }
  }, []);

  useEffect(() => {
    let unmounted = false;
    let attempt = 0;

    const connect = () => {
      if (unmounted) return;
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const ws = new WebSocket(`${protocol}//${window.location.host}/ws`);
      wsRef.current = ws;

      ws.onopen = () => {
        if (unmounted) return;
        attempt = 0;
        setWsConnected(true);
        setErrorMessage(null);

        if (pendingJoinRef.current) {
          const pending = pendingJoinRef.current;
          pendingJoinRef.current = null;
          ws.send(
            JSON.stringify({
              type: 'queue:join',
              region: pending.region,
              gender: pending.gender,
              ageConfirmed: pending.ageConfirmed,
              interests: pending.interests,
              inviteCode: pending.inviteCode,
            }),
          );
        }
      };

      ws.onmessage = (e) => {
        if (unmounted) return;
        try {
          const parsed = JSON.parse(String(e.data)) as ServerEvent;
          handleServerEvent(parsed);
        } catch {
          // Ignore malformed payloads
        }
      };

      ws.onclose = () => {
        if (unmounted) return;
        setWsConnected(false);
        wsRef.current = null;
        setPhase((prev) => (prev === 'connected' ? 'disconnected' : prev));

        const delay = Math.min(1000 * 2 ** attempt, 8000);
        attempt += 1;
        reconnectTimerRef.current = window.setTimeout(connect, delay);
      };

      ws.onerror = () => ws.close();
    };

    connect();

    return () => {
      unmounted = true;
      if (reconnectTimerRef.current) window.clearTimeout(reconnectTimerRef.current);
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
    };
  }, [handleServerEvent]);

  const joinQueue = useCallback(
    (
      targetRegion: Region,
      targetGender: Gender | null,
      targetAgeConfirmed: boolean,
      interests: string[],
      code: string | null,
    ) => {
      setErrorMessage(null);
      setView('chat');
      setPhase('searching');
      setInviteCode(code);
      setPriorityEndsAt(Date.now() + 12_000);
      setMatch(null);
      setMessages([]);
      setPartnerTyping(false);
      setGame(null);

      const sent = sendEvent({
        type: 'queue:join',
        region: targetRegion,
        gender: targetGender,
        ageConfirmed: targetAgeConfirmed,
        interests,
        inviteCode: code,
      });

      if (!sent) {
        pendingJoinRef.current = {
          region: targetRegion,
          gender: targetGender,
          ageConfirmed: targetAgeConfirmed,
          interests,
          inviteCode: code,
        };
      }
    },
    [sendEvent],
  );

  // Connect existing Supabase project (anonymous auth + heartbeat) when env vars are set
  useEffect(() => {
    if (!isSupabaseConfigured) return;
    let cancelled = false;
    let heartbeatId: number | null = null;

    ensureSupabaseAnonymousSession().then((uid) => {
      if (cancelled || !uid) return;
      void sendSupabaseHeartbeat();
      heartbeatId = window.setInterval(() => {
        void sendSupabaseHeartbeat();
      }, 25_000);
    });

    return () => {
      cancelled = true;
      if (heartbeatId !== null) window.clearInterval(heartbeatId);
    };
  }, []);

  // Support direct ?room=CODE invite links
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const roomParam = params.get('room');
    if (roomParam) {
      const sanitized = roomParam.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
      if (sanitized.length >= 4 && sanitized.length <= 10) {
        joinQueue(region, gender, ageConfirmed, selectedInterests, sanitized);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleToggleInterest = (topic: string) => {
    setSelectedInterests((prev) => {
      if (prev.includes(topic)) return prev.filter((item) => item !== topic);
      if (prev.length >= 5) return prev;
      return [...prev, topic];
    });
  };

  const handleGenderChange = (nextGender: Gender) => {
    setGender(nextGender);
    sendEvent({
      type: 'profile:update',
      gender: nextGender,
      ageConfirmed,
      region,
    });
  };

  const handleStartFlow = () => {
    if (gender && ageConfirmed) {
      const url = new URL(window.location.href);
      if (url.searchParams.has('room')) {
        url.searchParams.delete('room');
        window.history.replaceState({}, '', url.toString());
      }
      joinQueue(region, gender, ageConfirmed, selectedInterests, null);
    } else {
      setView('gender');
    }
  };

  const handleGenderContinue = () => {
    if (!gender || !ageConfirmed) return;
    joinQueue(region, gender, ageConfirmed, selectedInterests, null);
  };

  const handleCreateInviteRoom = () => {
    const code = generateInviteCode();
    const url = new URL(window.location.href);
    url.searchParams.set('room', code);
    window.history.replaceState({}, '', url.toString());
    joinQueue(region, gender, ageConfirmed, selectedInterests, code);
  };

  const handleBackHome = () => {
    sendEvent({ type: 'chat:leave' });
    const url = new URL(window.location.href);
    if (url.searchParams.has('room')) {
      url.searchParams.delete('room');
      window.history.replaceState({}, '', url.toString());
    }
    setView('landing');
    setPhase('idle');
    setInviteCode(null);
    setPriorityEndsAt(null);
    setMatch(null);
    setMessages([]);
    setPartnerTyping(false);
    setGame(null);
  };

  const handleEndChat = () => {
    sendEvent({ type: 'chat:end' });
    if (isSupabaseConfigured) {
      void callSupabaseEndChat();
    }
    setPhase('partner_left');
    setPartnerTyping(false);
    setMessages((prev) => [
      ...prev,
      {
        id: `sys-ended-${Date.now()}`,
        sender: 'system',
        text: 'You ended the conversation.',
        timestamp: Date.now(),
        reactions: {},
      },
    ]);
  };

  const handleSwitchRegion = (nextRegion: Region) => {
    setRegion(nextRegion);
    joinQueue(nextRegion, gender, ageConfirmed, selectedInterests, null);
  };

  const handleNextStranger = () => {
    if (!gender || !ageConfirmed) {
      setView('gender');
      return;
    }
    const url = new URL(window.location.href);
    if (url.searchParams.has('room')) {
      url.searchParams.delete('room');
      window.history.replaceState({}, '', url.toString());
    }
    joinQueue(region, gender, ageConfirmed, selectedInterests, null);
  };

  const handleNavigatePage = (page: PageView) => {
    setView(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleTheme = () => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));

  if (view === 'admin') {
    return (
      <AdminDashboard
        theme={theme}
        onToggleTheme={toggleTheme}
        onBackHome={handleBackHome}
      />
    );
  }

  if (view === 'privacy' || view === 'terms' || view === 'guidelines' || view === 'about') {
    return (
      <InfoPages
        page={view}
        lang={lang}
        onLangChange={setLang}
        theme={theme}
        onToggleTheme={toggleTheme}
        onNavigatePage={handleNavigatePage}
        onStartChat={handleStartFlow}
      />
    );
  }

  if (view === 'gender') {
    return (
      <GenderSelectView
        lang={lang}
        gender={gender}
        onGenderChange={handleGenderChange}
        ageConfirmed={ageConfirmed}
        onAgeConfirmChange={setAgeConfirmed}
        region={region}
        onRegionChange={setRegion}
        selectedInterests={selectedInterests}
        onToggleInterest={handleToggleInterest}
        stats={stats}
        theme={theme}
        onToggleTheme={toggleTheme}
        onBack={handleBackHome}
        onContinue={handleGenderContinue}
      />
    );
  }

  if (view === 'chat') {
    return (
      <ChatView
        lang={lang}
        phase={phase}
        wsConnected={wsConnected}
        region={region}
        selectedInterests={selectedInterests}
        inviteCode={inviteCode}
        priorityEndsAt={priorityEndsAt}
        match={match}
        messages={messages}
        partnerTyping={partnerTyping}
        game={game}
        stats={stats}
        errorMessage={errorMessage}
        theme={theme}
        soundEnabled={soundEnabled}
        onToggleTheme={toggleTheme}
        onToggleSound={() => setSoundEnabled((prev) => !prev)}
        onBackHome={handleBackHome}
        onEndChat={handleEndChat}
        onSendMessage={(text, isIcebreaker = false, stickerId?: string) =>
          sendEvent({ type: 'message:send', text, isIcebreaker, stickerId })
        }
        onTypingChange={(isTyping) => sendEvent({ type: 'typing:state', isTyping })}
        onToggleReaction={(messageId: string, emoji: ReactionEmoji) =>
          sendEvent({ type: 'reaction:toggle', messageId, emoji })
        }
        onNextStranger={handleNextStranger}
        onSwitchRegion={handleSwitchRegion}
        onStartGame={() => sendEvent({ type: 'game:start' })}
        onGameMove={(index) => sendEvent({ type: 'game:move', index })}
        onGameRematch={() => sendEvent({ type: 'game:rematch' })}
        onSubmitReport={(reason, block) => sendEvent({ type: 'report:submit', reason, block })}
        onDismissError={() => setErrorMessage(null)}
      />
    );
  }

  return (
    <LandingPage
      lang={lang}
      onLangChange={setLang}
      stats={stats}
      theme={theme}
      onToggleTheme={toggleTheme}
      onStartChat={handleStartFlow}
      onCreateInviteRoom={handleCreateInviteRoom}
      onNavigatePage={handleNavigatePage}
    />
  );
}
