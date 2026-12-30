export type Region = 'bangladesh' | 'worldwide';
export type Gender = 'male' | 'female';
export type Language = 'bn' | 'en';

export type PageView =
  | 'landing'
  | 'gender'
  | 'chat'
  | 'admin'
  | 'privacy'
  | 'terms'
  | 'guidelines'
  | 'about';

export type ChatPhase =
  | 'idle'
  | 'searching'
  | 'connected'
  | 'partner_left'
  | 'disconnected';

export type ReactionEmoji = '👍' | '😂' | '❤️' | '😮' | '🙏';

export interface ChatMessage {
  id: string;
  sender: 'me' | 'stranger' | 'system';
  text: string;
  stickerId?: string;
  timestamp: number;
  reactions: Record<string, ('me' | 'stranger')[]>;
  isIcebreaker?: boolean;
}

export interface LiveStats {
  totalOnline: number;
  maleOnline: number;
  femaleOnline: number;
  waitingMale: number;
  waitingFemale: number;
  activeChats: number;
}

export type GameCell = 'X' | 'O' | null;

export interface TicTacToeState {
  active: boolean;
  board: GameCell[];
  turn: 'X' | 'O';
  mySymbol: 'X' | 'O';
  winner: 'X' | 'O' | 'draw' | null;
  winningLine: number[] | null;
  score: {
    me: number;
    stranger: number;
    draws: number;
  };
  starter: 'X' | 'O';
}

export interface MatchPayload {
  roomId: string;
  region: Region;
  sharedInterests: string[];
  partnerGender: Gender | null;
  matchType: 'cross_gender' | 'same_gender' | 'invite';
  isInvite: boolean;
  connectedAt: number;
}

export interface ReportReason {
  id: string;
  label: string;
  labelBn: string;
  description: string;
  descriptionBn: string;
}

export type ServerEvent =
  | { type: 'welcome'; clientId: string; stats: LiveStats }
  | { type: 'stats'; stats: LiveStats }
  | {
      type: 'queue:joined';
      region: Region;
      gender: Gender;
      interests: string[];
      inviteCode: string | null;
      priorityEndsAt: number;
      priorityWindowMs: number;
    }
  | { type: 'queue:priority_expired'; message: string }
  | { type: 'queue:left' }
  | { type: 'matched'; payload: MatchPayload }
  | {
      type: 'message:new';
      message: {
        id: string;
        from: 'me' | 'stranger';
        text: string;
        stickerId?: string;
        timestamp: number;
        isIcebreaker?: boolean;
      };
    }
  | { type: 'system:notice'; text: string; timestamp: number }
  | {
      type: 'reaction:update';
      messageId: string;
      emoji: ReactionEmoji;
      from: 'me' | 'stranger';
      active: boolean;
    }
  | { type: 'typing:state'; isTyping: boolean }
  | { type: 'partner:left'; reason: 'skipped' | 'disconnected' | 'reported' | 'ended' | 'banned' }
  | { type: 'game:state'; game: TicTacToeState | null }
  | { type: 'report:confirmed'; blocked: boolean }
  | { type: 'banned'; message: string }
  | { type: 'error'; code: string; message: string };

export interface AdminReportItem {
  id: string;
  roomId: string;
  reason: string;
  status: 'open' | 'dismissed' | 'banned';
  createdAt: number;
  targetHash: string;
  reporterHash: string;
}

export interface AdminRoomItem {
  id: string;
  region: Region;
  matchType: 'cross_gender' | 'same_gender' | 'invite';
  genders: [Gender | null, Gender | null];
  connectedAt: number;
  messageCount: number;
}

export interface AdminQueueItem {
  gender: Gender | null;
  region: Region;
  waitSeconds: number;
  priorityActive: boolean;
  inviteOnly: boolean;
}

export interface AdminBanItem {
  targetHash: string;
  reason: string;
  bannedAt: number;
  expiresAt: number | null;
}

export interface AdminOverview {
  stats: LiveStats;
  totals: {
    peakOnline: number;
    totalMatches: number;
    totalReports: number;
    activeBans: number;
  };
  queue: AdminQueueItem[];
  rooms: AdminRoomItem[];
  reports: AdminReportItem[];
  bans: AdminBanItem[];
  health: {
    uptimeSeconds: number;
    memoryMb: number;
    nodeVersion: string;
    timestamp: number;
  };
}
