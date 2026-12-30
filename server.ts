import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import { WebSocket, WebSocketServer } from 'ws';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';
const CROSS_GENDER_PRIORITY_MS = 12_000;
const ADMIN_TOKEN_TTL_MS = 2 * 60 * 60 * 1000;

// Ephemeral runtime salt so raw IP addresses are never stored.
const SESSION_SALT = crypto.randomBytes(32);

type Region = 'bangladesh' | 'worldwide';
type Gender = 'male' | 'female';
type ReactionEmoji = '👍' | '😂' | '❤️' | '😮' | '🙏';
type GameCell = 'X' | 'O' | null;

const ALLOWED_REGIONS = new Set<Region>(['bangladesh', 'worldwide']);
const ALLOWED_GENDERS = new Set<Gender>(['male', 'female']);
const ALLOWED_REACTIONS = new Set<ReactionEmoji>(['👍', '😂', '❤️', '😮', '🙏']);
const ALLOWED_REPORT_REASONS = new Set<string>([
  'harassment',
  'inappropriate',
  'spam',
  'scam',
  'other',
]);
const ALLOWED_INTERESTS = new Set<string>([
  'Music',
  'Cricket',
  'Late Night',
  'Movies',
  'Coding',
  'Travel',
  'Study',
  'Tea & Cha',
  'Books',
  'Gaming',
]);
const ALLOWED_STICKER_IDS = new Set<string>([
  'hello_wave',
  'cha_cup',
  'rainy_night',
  'music_moon',
  'cricket_vibe',
  'two_cups',
]);

const WIN_LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

interface ClientRateState {
  messages: number[];
  joins: number[];
  actions: number[];
}

interface ClientSession {
  id: string;
  ipHash: string;
  ws: WebSocket;
  isAlive: boolean;
  region: Region;
  gender: Gender | null;
  ageConfirmed: boolean;
  interests: string[];
  inviteCode: string | null;
  roomId: string | null;
  queueJoinedAt: number | null;
  priorityEndsAt: number | null;
  priorityExpiredNotified: boolean;
  blockedClientIds: Set<string>;
  lastPartnerId: string | null;
  reportedRoomIds: Set<string>;
  rate: ClientRateState;
}

interface RoomGame {
  active: boolean;
  board: GameCell[];
  turn: 'X' | 'O';
  winner: 'X' | 'O' | 'draw' | null;
  winningLine: number[] | null;
  playerXId: string;
  playerOId: string;
  starter: 'X' | 'O';
  scores: Record<string, number>;
  draws: number;
}

interface ChatRoom {
  id: string;
  region: Region;
  matchType: 'cross_gender' | 'same_gender' | 'invite';
  sharedInterests: string[];
  isInvite: boolean;
  clients: [string, string];
  genders: [Gender | null, Gender | null];
  connectedAt: number;
  messageCount: number;
  messageIds: Set<string>;
  messageReactions: Map<string, Map<string, Set<string>>>;
  game: RoomGame | null;
}

interface AdminReportRecord {
  id: string;
  roomId: string;
  reason: string;
  status: 'open' | 'dismissed' | 'banned';
  createdAt: number;
  targetHash: string;
  reporterHash: string;
}

interface BanRecord {
  targetHash: string;
  reason: string;
  bannedAt: number;
  expiresAt: number | null;
}

interface AdminAuthCredential {
  salt: string;
  hash: string;
}

interface AdminSession {
  token: string;
  expiresAt: number;
}

const clients = new Map<string, ClientSession>();
const rooms = new Map<string, ChatRoom>();
const queue: string[] = [];
const inviteRooms = new Map<string, string>(); // code -> clientId waiting
const reports: AdminReportRecord[] = [];
const bans = new Map<string, BanRecord>();
const distinctReportTrackers = new Map<string, Set<string>>();
const adminSessions = new Map<string, AdminSession>();
const adminLoginAttempts = new Map<string, number[]>();

let claimedAdminCredential: AdminAuthCredential | null = null;
let peakOnline = 0;
let totalMatches = 0;

function hashIp(rawIp: string): string {
  return crypto.createHmac('sha256', SESSION_SALT).update(rawIp).digest('hex').slice(0, 24);
}

function getClientIp(req: http.IncomingMessage): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  return req.socket.remoteAddress || 'unknown';
}

function isWithinLimit(timestamps: number[], windowMs: number, maxCount: number): boolean {
  const now = Date.now();
  while (timestamps.length > 0 && now - timestamps[0] > windowMs) {
    timestamps.shift();
  }
  if (timestamps.length >= maxCount) {
    return false;
  }
  timestamps.push(now);
  return true;
}

function hashPassword(password: string, saltHex?: string): AdminAuthCredential {
  const salt = saltHex || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash: derived };
}

function verifySecretEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function getAdminAuthSource(): 'env' | 'claimed' | 'none' {
  if (process.env.ADMIN_PASSCODE && process.env.ADMIN_PASSCODE.trim().length > 0) {
    return 'env';
  }
  if (claimedAdminCredential) return 'claimed';
  return 'none';
}

function verifyAdminPasscode(input: string): boolean {
  const envPass = process.env.ADMIN_PASSCODE?.trim();
  if (envPass && envPass.length > 0) {
    return verifySecretEqual(input, envPass);
  }
  if (claimedAdminCredential) {
    const candidate = hashPassword(input, claimedAdminCredential.salt);
    return verifySecretEqual(candidate.hash, claimedAdminCredential.hash);
  }
  return false;
}

function sanitizeText(raw: unknown, maxLength: number): string {
  if (typeof raw !== 'string') return '';
  const cleaned = raw.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '');
  return cleaned.trim().slice(0, maxLength);
}

function sanitizeInterests(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const result: string[] = [];
  for (const item of raw) {
    if (typeof item === 'string' && ALLOWED_INTERESTS.has(item) && !seen.has(item)) {
      seen.add(item);
      result.push(item);
      if (result.length >= 5) break;
    }
  }
  return result;
}

function sanitizeInviteCode(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (trimmed.length < 4 || trimmed.length > 10) return null;
  return trimmed;
}

function safeSend(ws: WebSocket, payload: Record<string, unknown>): void {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(payload));
  }
}

function isIpBanned(ipHash: string): BanRecord | null {
  const rec = bans.get(ipHash);
  if (!rec) return null;
  if (rec.expiresAt !== null && rec.expiresAt <= Date.now()) {
    bans.delete(ipHash);
    return null;
  }
  return rec;
}

function getStats() {
  let maleOnline = 0;
  let femaleOnline = 0;
  for (const client of clients.values()) {
    if (client.gender === 'male') maleOnline += 1;
    else if (client.gender === 'female') femaleOnline += 1;
  }

  let waitingMale = 0;
  let waitingFemale = 0;
  const waitingIds = new Set<string>([...queue, ...inviteRooms.values()]);
  for (const cid of waitingIds) {
    const c = clients.get(cid);
    if (!c) continue;
    if (c.gender === 'male') waitingMale += 1;
    else if (c.gender === 'female') waitingFemale += 1;
  }

  if (clients.size > peakOnline) {
    peakOnline = clients.size;
  }

  return {
    totalOnline: clients.size,
    maleOnline,
    femaleOnline,
    waitingMale,
    waitingFemale,
    activeChats: rooms.size,
  };
}

let statsBroadcastTimer: NodeJS.Timeout | null = null;
function scheduleStatsBroadcast(): void {
  if (statsBroadcastTimer) return;
  statsBroadcastTimer = setTimeout(() => {
    statsBroadcastTimer = null;
    const stats = getStats();
    const payload = JSON.stringify({ type: 'stats', stats });
    for (const client of clients.values()) {
      if (client.ws.readyState === WebSocket.OPEN) {
        client.ws.send(payload);
      }
    }
  }, 150);
}

function removeFromQueueAndInvite(client: ClientSession): void {
  const idx = queue.indexOf(client.id);
  if (idx !== -1) {
    queue.splice(idx, 1);
  }
  if (client.inviteCode) {
    const waitingId = inviteRooms.get(client.inviteCode);
    if (waitingId === client.id) {
      inviteRooms.delete(client.inviteCode);
    }
    client.inviteCode = null;
  }
  client.queueJoinedAt = null;
  client.priorityEndsAt = null;
  client.priorityExpiredNotified = false;
}

function getPartnerId(room: ChatRoom, clientId: string): string | null {
  if (room.clients[0] === clientId) return room.clients[1];
  if (room.clients[1] === clientId) return room.clients[0];
  return null;
}

function serializeGameForClient(room: ChatRoom, clientId: string) {
  const game = room.game;
  if (!game) return null;
  const mySymbol: 'X' | 'O' = game.playerXId === clientId ? 'X' : 'O';
  const partnerId = getPartnerId(room, clientId);
  return {
    active: game.active,
    board: game.board,
    turn: game.turn,
    mySymbol,
    winner: game.winner,
    winningLine: game.winningLine,
    starter: game.starter,
    score: {
      me: game.scores[clientId] || 0,
      stranger: partnerId ? game.scores[partnerId] || 0 : 0,
      draws: game.draws,
    },
  };
}

function broadcastGameState(room: ChatRoom): void {
  for (const cid of room.clients) {
    const client = clients.get(cid);
    if (client) {
      safeSend(client.ws, {
        type: 'game:state',
        game: serializeGameForClient(room, cid),
      });
    }
  }
}

function teardownRoom(
  client: ClientSession,
  reason: 'skipped' | 'disconnected' | 'reported' | 'ended' | 'banned',
): void {
  const roomId = client.roomId;
  if (!roomId) return;

  const room = rooms.get(roomId);
  rooms.delete(roomId);
  client.roomId = null;

  if (!room) return;

  const partnerId = getPartnerId(room, client.id);
  if (partnerId) {
    client.lastPartnerId = partnerId;
    const partner = clients.get(partnerId);
    if (partner) {
      partner.roomId = null;
      partner.lastPartnerId = client.id;
      safeSend(partner.ws, {
        type: 'partner:left',
        reason,
      });
      safeSend(partner.ws, {
        type: 'game:state',
        game: null,
      });
    }
  }

  // Immediately clear ephemeral room contents so zero chat history persists.
  room.messageIds.clear();
  room.messageReactions.clear();
  room.game = null;
  scheduleStatsBroadcast();
}

function createRoom(
  a: ClientSession,
  b: ClientSession,
  region: Region,
  sharedInterests: string[],
  isInvite: boolean,
): void {
  removeFromQueueAndInvite(a);
  removeFromQueueAndInvite(b);

  const matchType: 'cross_gender' | 'same_gender' | 'invite' = isInvite
    ? 'invite'
    : a.gender && b.gender && a.gender !== b.gender
      ? 'cross_gender'
      : 'same_gender';

  const roomId = crypto.randomUUID();
  const connectedAt = Date.now();
  const room: ChatRoom = {
    id: roomId,
    region,
    matchType,
    sharedInterests,
    isInvite,
    clients: [a.id, b.id],
    genders: [a.gender, b.gender],
    connectedAt,
    messageCount: 0,
    messageIds: new Set(),
    messageReactions: new Map(),
    game: null,
  };

  rooms.set(roomId, room);
  totalMatches += 1;
  a.roomId = roomId;
  b.roomId = roomId;
  a.lastPartnerId = b.id;
  b.lastPartnerId = a.id;

  safeSend(a.ws, {
    type: 'matched',
    payload: {
      roomId,
      region,
      sharedInterests,
      partnerGender: b.gender,
      matchType,
      isInvite,
      connectedAt,
    },
  });

  safeSend(b.ws, {
    type: 'matched',
    payload: {
      roomId,
      region,
      sharedInterests,
      partnerGender: a.gender,
      matchType,
      isInvite,
      connectedAt,
    },
  });

  scheduleStatsBroadcast();
}

function checkWinner(board: GameCell[]): { winner: 'X' | 'O' | 'draw' | null; line: number[] | null } {
  for (const line of WIN_LINES) {
    const [a, b, c] = line;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], line };
    }
  }
  if (board.every((cell) => cell !== null)) {
    return { winner: 'draw', line: null };
  }
  return { winner: null, line: null };
}

function canBasePair(a: ClientSession, b: ClientSession): boolean {
  if (a.id === b.id) return false;
  if (a.roomId || b.roomId) return false;
  if (a.ws.readyState !== WebSocket.OPEN || b.ws.readyState !== WebSocket.OPEN) return false;
  if (a.blockedClientIds.has(b.id) || b.blockedClientIds.has(a.id)) return false;
  if (isIpBanned(a.ipHash) || isIpBanned(b.ipHash)) return false;
  if (a.region !== b.region) return false;
  if (!a.ageConfirmed || !b.ageConfirmed) return false;
  return true;
}

/**
 * Matches a waiting client using AJaira ALAP's 12-second cross-gender priority rule:
 * 1. Immediately prioritize opposite-gender candidates (with bonus for shared interests).
 * 2. If no opposite-gender candidate exists, wait up to 12 seconds.
 * 3. Once either client's 12-second priority window expires, allow same-gender matching.
 */
function findBestMatchFor(client: ClientSession, now: number): { partner: ClientSession; shared: string[] } | null {
  let bestCandidate: ClientSession | null = null;
  let bestScore = -1;
  let bestShared: string[] = [];

  for (let i = 0; i < queue.length; i++) {
    const candidateId = queue[i];
    const candidate = clients.get(candidateId);
    if (!candidate || candidate.ws.readyState !== WebSocket.OPEN || candidate.roomId) {
      queue.splice(i, 1);
      i -= 1;
      continue;
    }
    if (!canBasePair(client, candidate)) continue;

    const isCrossGender = Boolean(
      client.gender && candidate.gender && client.gender !== candidate.gender,
    );

    const clientExpired = client.priorityEndsAt !== null && now >= client.priorityEndsAt;
    const candidateExpired = candidate.priorityEndsAt !== null && now >= candidate.priorityEndsAt;

    if (!isCrossGender && !clientExpired && !candidateExpired) {
      continue;
    }

    const shared = client.interests.filter((tag) => candidate.interests.includes(tag));
    const recentPenalty =
      client.lastPartnerId === candidate.id || candidate.lastPartnerId === client.id ? -15 : 0;
    const crossBonus = isCrossGender ? 100 : 0;
    const score = crossBonus + shared.length * 10 + recentPenalty;

    if (score > bestScore) {
      bestScore = score;
      bestCandidate = candidate;
      bestShared = shared;
    }
  }

  if (!bestCandidate) return null;
  return { partner: bestCandidate, shared: bestShared };
}

function enqueueAndTryMatch(client: ClientSession): void {
  const now = Date.now();
  client.queueJoinedAt = now;
  client.priorityEndsAt = now + CROSS_GENDER_PRIORITY_MS;
  client.priorityExpiredNotified = false;

  const immediate = findBestMatchFor(client, now);
  if (immediate) {
    createRoom(client, immediate.partner, client.region, immediate.shared, false);
    return;
  }

  if (!queue.includes(client.id)) {
    queue.push(client.id);
  }

  safeSend(client.ws, {
    type: 'queue:joined',
    region: client.region,
    gender: client.gender,
    interests: client.interests,
    inviteCode: null,
    priorityEndsAt: client.priorityEndsAt,
    priorityWindowMs: CROSS_GENDER_PRIORITY_MS,
  });
  scheduleStatsBroadcast();
}

function sweepWaitingQueue(): void {
  if (queue.length === 0) return;
  const now = Date.now();

  for (let i = 0; i < queue.length; i++) {
    const cid = queue[i];
    const client = clients.get(cid);
    if (!client || client.ws.readyState !== WebSocket.OPEN || client.roomId) {
      queue.splice(i, 1);
      i -= 1;
      continue;
    }

    if (
      client.priorityEndsAt !== null &&
      now >= client.priorityEndsAt &&
      !client.priorityExpiredNotified
    ) {
      client.priorityExpiredNotified = true;
      safeSend(client.ws, {
        type: 'queue:priority_expired',
        message: 'Expanding match search to everyone waiting online.',
      });
    }

    const found = findBestMatchFor(client, now);
    if (found) {
      createRoom(client, found.partner, client.region, found.shared, false);
      // Restart scan cleanly because queue indices changed.
      i = -1;
    }
  }
}

function banByIpHash(targetHash: string, reason: string, durationMs: number | null): void {
  bans.set(targetHash, {
    targetHash,
    reason,
    bannedAt: Date.now(),
    expiresAt: durationMs === null ? null : Date.now() + durationMs,
  });

  // Immediately disconnect any active sessions matching this salted IP hash.
  for (const client of clients.values()) {
    if (client.ipHash === targetHash) {
      removeFromQueueAndInvite(client);
      teardownRoom(client, 'banned');
      safeSend(client.ws, {
        type: 'banned',
        message: 'Your session has been suspended due to community guideline violations.',
      });
    }
  }
  scheduleStatsBroadcast();
}

function handleClientMessage(client: ClientSession, rawText: string): void {
  let data: Record<string, unknown>;
  try {
    const parsed = JSON.parse(rawText);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return;
    data = parsed as Record<string, unknown>;
  } catch {
    return;
  }

  const msgType = data.type;
  if (typeof msgType !== 'string') return;

  if (msgType === 'ping') {
    safeSend(client.ws, { type: 'pong' });
    return;
  }

  if (msgType === 'profile:update') {
    if (typeof data.gender === 'string' && ALLOWED_GENDERS.has(data.gender as Gender)) {
      client.gender = data.gender as Gender;
    }
    if (typeof data.ageConfirmed === 'boolean') {
      client.ageConfirmed = data.ageConfirmed;
    }
    if (typeof data.region === 'string' && ALLOWED_REGIONS.has(data.region as Region)) {
      client.region = data.region as Region;
    }
    scheduleStatsBroadcast();
    return;
  }

  if (msgType === 'queue:join') {
    if (isIpBanned(client.ipHash)) {
      safeSend(client.ws, {
        type: 'banned',
        message: 'Your session is temporarily restricted due to moderation reports.',
      });
      return;
    }
    if (!isWithinLimit(client.rate.joins, 10_000, 12)) {
      safeSend(client.ws, {
        type: 'error',
        code: 'RATE_LIMIT',
        message: 'Slow down a moment before starting a new search.',
      });
      return;
    }

    const gender: Gender | null =
      typeof data.gender === 'string' && ALLOWED_GENDERS.has(data.gender as Gender)
        ? (data.gender as Gender)
        : client.gender;

    const ageConfirmed = data.ageConfirmed === true || client.ageConfirmed;
    const region: Region =
      typeof data.region === 'string' && ALLOWED_REGIONS.has(data.region as Region)
        ? (data.region as Region)
        : 'bangladesh';
    const interests = sanitizeInterests(data.interests);
    const inviteCode = sanitizeInviteCode(data.inviteCode);

    if (!inviteCode) {
      if (!gender) {
        safeSend(client.ws, {
          type: 'error',
          code: 'GENDER_REQUIRED',
          message: 'Please select Male or Female before starting a chat.',
        });
        return;
      }
      if (!ageConfirmed) {
        safeSend(client.ws, {
          type: 'error',
          code: 'AGE_REQUIRED',
          message: 'You must confirm that you are 18 or older to join.',
        });
        return;
      }
    }

    if (client.roomId) {
      teardownRoom(client, 'skipped');
    }
    removeFromQueueAndInvite(client);

    client.gender = gender;
    client.ageConfirmed = ageConfirmed;
    client.region = region;
    client.interests = interests;

    if (inviteCode) {
      const hostId = inviteRooms.get(inviteCode);
      if (hostId && hostId !== client.id) {
        const host = clients.get(hostId);
        if (host && !host.roomId && host.ws.readyState === WebSocket.OPEN) {
          const shared = client.interests.filter((tag) => host.interests.includes(tag));
          createRoom(host, client, host.region, shared, true);
          return;
        }
        inviteRooms.delete(inviteCode);
      }

      inviteRooms.set(inviteCode, client.id);
      client.inviteCode = inviteCode;
      client.queueJoinedAt = Date.now();
      client.priorityEndsAt = Date.now() + CROSS_GENDER_PRIORITY_MS;
      safeSend(client.ws, {
        type: 'queue:joined',
        region,
        gender: gender || 'male',
        interests,
        inviteCode,
        priorityEndsAt: client.priorityEndsAt,
        priorityWindowMs: CROSS_GENDER_PRIORITY_MS,
      });
      scheduleStatsBroadcast();
      return;
    }

    enqueueAndTryMatch(client);
    return;
  }

  if (msgType === 'queue:leave') {
    removeFromQueueAndInvite(client);
    safeSend(client.ws, { type: 'queue:left' });
    scheduleStatsBroadcast();
    return;
  }

  if (msgType === 'chat:end') {
    removeFromQueueAndInvite(client);
    teardownRoom(client, 'ended');
    safeSend(client.ws, { type: 'queue:left' });
    scheduleStatsBroadcast();
    return;
  }

  if (msgType === 'chat:leave') {
    removeFromQueueAndInvite(client);
    teardownRoom(client, 'skipped');
    safeSend(client.ws, { type: 'queue:left' });
    scheduleStatsBroadcast();
    return;
  }

  if (msgType === 'message:send') {
    if (!client.roomId) return;
    const room = rooms.get(client.roomId);
    if (!room) return;

    if (isIpBanned(client.ipHash)) {
      teardownRoom(client, 'banned');
      return;
    }

    if (!isWithinLimit(client.rate.messages, 2500, 6)) {
      safeSend(client.ws, {
        type: 'error',
        code: 'RATE_LIMIT',
        message: 'You are sending messages too quickly.',
      });
      return;
    }

    const rawStickerId = typeof data.stickerId === 'string' ? data.stickerId.trim() : '';
    const stickerId = ALLOWED_STICKER_IDS.has(rawStickerId) ? rawStickerId : undefined;
    const text = sanitizeText(data.text, stickerId ? 200 : 1000);
    if (!text && !stickerId) return;

    const isIcebreaker = Boolean(data.isIcebreaker) && !stickerId;
    const id = crypto.randomUUID();
    const timestamp = Date.now();

    room.messageCount += 1;
    room.messageIds.add(id);
    if (room.messageIds.size > 500) {
      const oldest = room.messageIds.values().next().value;
      if (oldest) {
        room.messageIds.delete(oldest);
        room.messageReactions.delete(oldest);
      }
    }

    safeSend(client.ws, {
      type: 'message:new',
      message: { id, from: 'me', text, stickerId, timestamp, isIcebreaker },
    });

    const partnerId = getPartnerId(room, client.id);
    const partner = partnerId ? clients.get(partnerId) : null;
    if (partner) {
      safeSend(partner.ws, {
        type: 'message:new',
        message: { id, from: 'stranger', text, stickerId, timestamp, isIcebreaker },
      });
    }
    return;
  }

  if (msgType === 'typing:state') {
    if (!client.roomId) return;
    const room = rooms.get(client.roomId);
    if (!room) return;
    const partnerId = getPartnerId(room, client.id);
    const partner = partnerId ? clients.get(partnerId) : null;
    if (partner) {
      safeSend(partner.ws, {
        type: 'typing:state',
        isTyping: Boolean(data.isTyping),
      });
    }
    return;
  }

  if (msgType === 'reaction:toggle') {
    if (!client.roomId) return;
    if (!isWithinLimit(client.rate.actions, 3000, 12)) return;
    const room = rooms.get(client.roomId);
    if (!room) return;

    const messageId = typeof data.messageId === 'string' ? data.messageId : '';
    const emoji = data.emoji as ReactionEmoji;
    if (!messageId || !room.messageIds.has(messageId) || !ALLOWED_REACTIONS.has(emoji)) return;

    let msgMap = room.messageReactions.get(messageId);
    if (!msgMap) {
      msgMap = new Map();
      room.messageReactions.set(messageId, msgMap);
    }
    let reactors = msgMap.get(emoji);
    if (!reactors) {
      reactors = new Set();
      msgMap.set(emoji, reactors);
    }

    const active = !reactors.has(client.id);
    if (active) reactors.add(client.id);
    else reactors.delete(client.id);

    safeSend(client.ws, {
      type: 'reaction:update',
      messageId,
      emoji,
      from: 'me',
      active,
    });

    const partnerId = getPartnerId(room, client.id);
    const partner = partnerId ? clients.get(partnerId) : null;
    if (partner) {
      safeSend(partner.ws, {
        type: 'reaction:update',
        messageId,
        emoji,
        from: 'stranger',
        active,
      });
    }
    return;
  }

  if (msgType === 'game:start') {
    if (!client.roomId) return;
    if (!isWithinLimit(client.rate.actions, 3000, 8)) return;
    const room = rooms.get(client.roomId);
    if (!room) return;

    if (room.game && room.game.active) {
      broadcastGameState(room);
      return;
    }

    const partnerId = getPartnerId(room, client.id);
    if (!partnerId) return;

    room.game = {
      active: true,
      board: Array(9).fill(null),
      turn: 'X',
      winner: null,
      winningLine: null,
      playerXId: client.id,
      playerOId: partnerId,
      starter: 'X',
      scores: {
        [client.id]: 0,
        [partnerId]: 0,
      },
      draws: 0,
    };

    broadcastGameState(room);
    safeSend(client.ws, {
      type: 'system:notice',
      text: 'You started a game of Tic-Tac-Toe.',
      timestamp: Date.now(),
    });
    const partner = clients.get(partnerId);
    if (partner) {
      safeSend(partner.ws, {
        type: 'system:notice',
        text: 'Stranger started a game of Tic-Tac-Toe. Open Play & Prompts to join.',
        timestamp: Date.now(),
      });
    }
    return;
  }

  if (msgType === 'game:move') {
    if (!client.roomId) return;
    if (!isWithinLimit(client.rate.actions, 3000, 12)) return;
    const room = rooms.get(client.roomId);
    if (!room || !room.game || !room.game.active || room.game.winner) return;

    const index = data.index;
    if (typeof index !== 'number' || !Number.isInteger(index) || index < 0 || index > 8) return;

    const game = room.game;
    const symbol: 'X' | 'O' = game.playerXId === client.id ? 'X' : 'O';
    if (game.turn !== symbol || game.board[index] !== null) return;

    game.board[index] = symbol;
    const result = checkWinner(game.board);
    if (result.winner) {
      game.winner = result.winner;
      game.winningLine = result.line;
      if (result.winner === 'draw') {
        game.draws += 1;
      } else {
        const winnerId = result.winner === 'X' ? game.playerXId : game.playerOId;
        game.scores[winnerId] = (game.scores[winnerId] || 0) + 1;
      }
    } else {
      game.turn = symbol === 'X' ? 'O' : 'X';
    }

    broadcastGameState(room);
    return;
  }

  if (msgType === 'game:rematch') {
    if (!client.roomId) return;
    if (!isWithinLimit(client.rate.actions, 3000, 8)) return;
    const room = rooms.get(client.roomId);
    if (!room || !room.game) return;

    const game = room.game;
    const nextStarter: 'X' | 'O' = game.starter === 'X' ? 'O' : 'X';
    game.board = Array(9).fill(null);
    game.starter = nextStarter;
    game.turn = nextStarter;
    game.winner = null;
    game.winningLine = null;
    game.active = true;

    broadcastGameState(room);
    return;
  }

  if (msgType === 'report:submit') {
    if (!client.roomId) return;
    const room = rooms.get(client.roomId);
    if (!room || client.reportedRoomIds.has(room.id)) return;

    const reason =
      typeof data.reason === 'string' && ALLOWED_REPORT_REASONS.has(data.reason)
        ? data.reason
        : 'other';
    const shouldBlock = data.block !== false;
    client.reportedRoomIds.add(room.id);

    const partnerId = getPartnerId(room, client.id);
    const partner = partnerId ? clients.get(partnerId) : null;

    if (partner) {
      if (shouldBlock) {
        client.blockedClientIds.add(partner.id);
      }

      reports.unshift({
        id: crypto.randomUUID(),
        roomId: room.id.slice(0, 8),
        reason,
        status: 'open',
        createdAt: Date.now(),
        targetHash: partner.ipHash,
        reporterHash: client.ipHash,
      });
      if (reports.length > 100) {
        reports.pop();
      }

      let distinctSet = distinctReportTrackers.get(partner.ipHash);
      if (!distinctSet) {
        distinctSet = new Set();
        distinctReportTrackers.set(partner.ipHash, distinctSet);
      }
      distinctSet.add(client.ipHash);
      if (distinctSet.size >= 3) {
        banByIpHash(partner.ipHash, 'Auto-suspended after 3 distinct reports', 15 * 60 * 1000);
      }
    }

    safeSend(client.ws, {
      type: 'report:confirmed',
      blocked: shouldBlock,
    });

    if (shouldBlock && client.roomId) {
      teardownRoom(client, 'reported');
    }
    return;
  }
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }
  const token = authHeader.slice(7).trim();
  const session = adminSessions.get(token);
  if (!session || session.expiresAt <= Date.now()) {
    if (session) adminSessions.delete(token);
    res.status(401).json({ error: 'Session expired or invalid' });
    return;
  }
  next();
}

async function startServer(): Promise<void> {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '16kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  app.get('/api/stats', (_req: Request, res: Response) => {
    res.json(getStats());
  });

  // Public status telling the UI whether to show login or first-run claim form.
  app.get('/api/admin/status', (_req: Request, res: Response) => {
    const source = getAdminAuthSource();
    res.json({
      configured: source !== 'none',
      source,
    });
  });

  // One-time bootstrap claim form when ADMIN_PASSCODE env secret is unset.
  app.post('/api/admin/setup', (req: Request, res: Response) => {
    if (getAdminAuthSource() !== 'none') {
      res.status(409).json({ error: 'Admin password is already configured.' });
      return;
    }
    const password = typeof req.body?.password === 'string' ? req.body.password.trim() : '';
    if (password.length < 6 || password.length > 128) {
      res.status(400).json({ error: 'Password must be at least 6 characters.' });
      return;
    }
    claimedAdminCredential = hashPassword(password);
    const token = crypto.randomBytes(32).toString('hex');
    adminSessions.set(token, { token, expiresAt: Date.now() + ADMIN_TOKEN_TTL_MS });
    res.json({ token, expiresInMs: ADMIN_TOKEN_TTL_MS });
  });

  app.post('/api/admin/login', (req: Request, res: Response) => {
    const ipHash = hashIp(getClientIp(req));
    let attempts = adminLoginAttempts.get(ipHash);
    if (!attempts) {
      attempts = [];
      adminLoginAttempts.set(ipHash, attempts);
    }
    if (!isWithinLimit(attempts, 5 * 60 * 1000, 10)) {
      res.status(429).json({ error: 'Too many login attempts. Please wait a few minutes.' });
      return;
    }

    if (getAdminAuthSource() === 'none') {
      res.status(400).json({ error: 'Admin password is not configured yet.' });
      return;
    }

    const password = typeof req.body?.password === 'string' ? req.body.password.trim() : '';
    if (!password || !verifyAdminPasscode(password)) {
      res.status(401).json({ error: 'Invalid admin password.' });
      return;
    }

    const token = crypto.randomBytes(32).toString('hex');
    adminSessions.set(token, { token, expiresAt: Date.now() + ADMIN_TOKEN_TTL_MS });
    res.json({ token, expiresInMs: ADMIN_TOKEN_TTL_MS });
  });

  app.post('/api/admin/logout', (req: Request, res: Response) => {
    const authHeader = req.headers.authorization;
    if (authHeader?.startsWith('Bearer ')) {
      adminSessions.delete(authHeader.slice(7).trim());
    }
    res.json({ ok: true });
  });

  app.get('/api/admin/overview', requireAdmin, (_req: Request, res: Response) => {
    const now = Date.now();
    const stats = getStats();
    const waitingIds = Array.from(new Set<string>([...queue, ...inviteRooms.values()]));
    const queueList = waitingIds
      .map((cid) => clients.get(cid))
      .filter((c): c is ClientSession => Boolean(c))
      .map((c) => ({
        gender: c.gender,
        region: c.region,
        waitSeconds: c.queueJoinedAt ? Math.max(0, Math.floor((now - c.queueJoinedAt) / 1000)) : 0,
        priorityActive: c.priorityEndsAt !== null && now < c.priorityEndsAt,
        inviteOnly: Boolean(c.inviteCode),
      }));

    // Strictly limited metadata — never expose chat message text to admin dashboard.
    const roomList = Array.from(rooms.values()).map((r) => ({
      id: r.id.slice(0, 8),
      region: r.region,
      matchType: r.matchType,
      genders: r.genders,
      connectedAt: r.connectedAt,
      messageCount: r.messageCount,
    }));

    const activeBans = Array.from(bans.values()).filter(
      (b) => b.expiresAt === null || b.expiresAt > now,
    );

    const mem = process.memoryUsage();
    res.json({
      stats,
      totals: {
        peakOnline,
        totalMatches,
        totalReports: reports.length,
        activeBans: activeBans.length,
      },
      queue: queueList,
      rooms: roomList,
      reports: reports.slice(0, 50),
      bans: activeBans,
      health: {
        uptimeSeconds: Math.floor(process.uptime()),
        memoryMb: Math.round((mem.rss / 1024 / 1024) * 10) / 10,
        nodeVersion: process.version,
        timestamp: now,
      },
    });
  });

  app.post('/api/admin/reports/:id/action', requireAdmin, (req: Request, res: Response) => {
    const reportId = req.params.id;
    const action = req.body?.action;
    const record = reports.find((r) => r.id === reportId);
    if (!record) {
      res.status(404).json({ error: 'Report not found.' });
      return;
    }

    if (action === 'dismiss') {
      record.status = 'dismissed';
      res.json({ ok: true, status: record.status });
      return;
    }

    if (action === 'ban') {
      record.status = 'banned';
      banByIpHash(record.targetHash, `Admin action: ${record.reason}`, 24 * 60 * 60 * 1000);
      res.json({ ok: true, status: record.status });
      return;
    }

    res.status(400).json({ error: 'Invalid action.' });
  });

  app.post('/api/admin/unban', requireAdmin, (req: Request, res: Response) => {
    const targetHash = typeof req.body?.targetHash === 'string' ? req.body.targetHash.trim() : '';
    if (!targetHash) {
      res.status(400).json({ error: 'Missing target hash.' });
      return;
    }
    bans.delete(targetHash);
    distinctReportTrackers.delete(targetHash);
    res.json({ ok: true });
  });

  const server = http.createServer(app);
  const wss = new WebSocketServer({
    server,
    path: '/ws',
    maxPayload: 8192,
  });

  wss.on('connection', (ws: WebSocket, req: http.IncomingMessage) => {
    const clientId = crypto.randomUUID();
    const ipHash = hashIp(getClientIp(req));

    const client: ClientSession = {
      id: clientId,
      ipHash,
      ws,
      isAlive: true,
      region: 'bangladesh',
      gender: null,
      ageConfirmed: false,
      interests: [],
      inviteCode: null,
      roomId: null,
      queueJoinedAt: null,
      priorityEndsAt: null,
      priorityExpiredNotified: false,
      blockedClientIds: new Set(),
      lastPartnerId: null,
      reportedRoomIds: new Set(),
      rate: {
        messages: [],
        joins: [],
        actions: [],
      },
    };

    clients.set(clientId, client);
    safeSend(ws, { type: 'welcome', clientId, stats: getStats() });
    scheduleStatsBroadcast();

    ws.on('pong', () => {
      client.isAlive = true;
    });

    ws.on('message', (raw: Buffer | ArrayBuffer | Buffer[]) => {
      handleClientMessage(client, raw.toString());
    });

    ws.on('close', () => {
      removeFromQueueAndInvite(client);
      teardownRoom(client, 'disconnected');
      clients.delete(clientId);
      scheduleStatsBroadcast();
    });

    ws.on('error', () => {
      removeFromQueueAndInvite(client);
      teardownRoom(client, 'disconnected');
      clients.delete(clientId);
      scheduleStatsBroadcast();
    });
  });

  // 1-second sweep for 12s cross-gender priority expiry & fallback pairing.
  const matchSweep = setInterval(() => {
    sweepWaitingQueue();
  }, 1000);

  // Heartbeat to prune dead sockets & keep live counters accurate.
  const heartbeat = setInterval(() => {
    for (const client of clients.values()) {
      if (!client.isAlive) {
        removeFromQueueAndInvite(client);
        teardownRoom(client, 'disconnected');
        clients.delete(client.id);
        client.ws.terminate();
        continue;
      }
      client.isAlive = false;
      client.ws.ping();
    }
    const now = Date.now();
    for (const [token, session] of adminSessions.entries()) {
      if (session.expiresAt <= now) {
        adminSessions.delete(token);
      }
    }
  }, 25_000);

  wss.on('close', () => {
    clearInterval(matchSweep);
    clearInterval(heartbeat);
  });

  // Serve Google Search Console HTML verification file directly at root path.
  app.get('/google08b302d789f3a4db.html', (_req: Request, res: Response) => {
    const publicFile = path.resolve(__dirname, 'public', 'google08b302d789f3a4db.html');
    const distFile = path.resolve(__dirname, 'dist', 'google08b302d789f3a4db.html');
    const filePath = fs.existsSync(publicFile) ? publicFile : distFile;
    res.type('text/html; charset=utf-8').sendFile(filePath);
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (req: Request, res: Response, next) => {
        if (req.path.startsWith('/api/') || req.path.startsWith('/ws')) {
          return next();
        }
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`AJaira ALAP server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
