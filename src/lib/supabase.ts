import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { LiveStats } from '../types/chat';

function normalizeSupabaseUrl(raw: string | undefined): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;
    // Strip trailing /rest/v1 or slashes if user pasted the REST base URL.
    const cleanPath = parsed.pathname.replace(/\/rest\/v1\/?$/i, '').replace(/\/+$/, '');
    return `${parsed.origin}${cleanPath}`;
  } catch {
    return null;
  }
}

const rawUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const rawKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined;

const supabaseUrl = normalizeSupabaseUrl(rawUrl);
const supabasePublishableKey = rawKey?.trim() || null;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabasePublishableKey);

export const supabase: SupabaseClient | null =
  supabaseUrl && supabasePublishableKey
    ? createClient(supabaseUrl, supabasePublishableKey, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: false,
        },
      })
    : null;

interface SupabaseLiveStatsRow {
  online?: number;
  male?: number;
  female?: number;
  waiting_male?: number;
  waiting_female?: number;
  active_rooms?: number;
}

export async function ensureSupabaseAnonymousSession(): Promise<string | null> {
  if (!supabase) return null;
  try {
    const { data: existing } = await supabase.auth.getSession();
    if (existing.session?.user?.id) {
      return existing.session.user.id;
    }
    const { data, error } = await supabase.auth.signInAnonymously();
    if (error) return null;
    return data.user?.id ?? null;
  } catch {
    return null;
  }
}

export async function sendSupabaseHeartbeat(): Promise<boolean> {
  if (!supabase) return false;
  try {
    const { error } = await supabase.rpc('heartbeat');
    return !error;
  } catch {
    return false;
  }
}

export async function fetchSupabaseLiveStats(): Promise<LiveStats | null> {
  if (!supabase) return null;
  try {
    const { data, error } = await supabase.rpc('get_live_stats');
    if (error || !data || typeof data !== 'object') return null;
    const row = data as SupabaseLiveStatsRow;
    return {
      totalOnline: Number(row.online) || 0,
      maleOnline: Number(row.male) || 0,
      femaleOnline: Number(row.female) || 0,
      waitingMale: Number(row.waiting_male) || 0,
      waitingFemale: Number(row.waiting_female) || 0,
      activeChats: Number(row.active_rooms) || 0,
    };
  } catch {
    return null;
  }
}

export async function callSupabaseEndChat(): Promise<boolean> {
  if (!supabase) return false;
  try {
    const { error } = await supabase.rpc('end_chat');
    return !error;
  } catch {
    return false;
  }
}
