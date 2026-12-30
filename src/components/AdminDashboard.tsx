import { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  Ban,
  Check,
  Lock,
  LogOut,
  Moon,
  RefreshCw,
  ShieldCheck,
  Sun,
} from 'lucide-react';
import type { AdminOverview } from '../types/chat';
import { BrandMark } from './BrandMark';

interface AdminDashboardProps {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onBackHome: () => void;
}

function formatUptime(totalSeconds: number): string {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  return `${h}h ${m}m ${s}s`;
}

function formatClock(timestamp: number): string {
  return new Date(timestamp).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export function AdminDashboard({ theme, onToggleTheme, onBackHome }: AdminDashboardProps) {
  // Keep admin token strictly in React memory (never persisted to localStorage/sessionStorage).
  const [token, setToken] = useState<string | null>(null);
  const [authStatus, setAuthStatus] = useState<{
    loaded: boolean;
    configured: boolean;
    source: 'env' | 'claimed' | 'none';
  }>({ loaded: false, configured: false, source: 'none' });
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [loadingData, setLoadingData] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'reports' | 'bans'>('overview');

  useEffect(() => {
    fetch('/api/admin/status')
      .then((res) => res.json())
      .then((data) => {
        setAuthStatus({
          loaded: true,
          configured: Boolean(data.configured),
          source: data.source || 'none',
        });
      })
      .catch(() => {
        setAuthStatus({ loaded: true, configured: true, source: 'env' });
      });
  }, []);

  const fetchOverview = useCallback(async (activeToken: string) => {
    setLoadingData(true);
    try {
      const res = await fetch('/api/admin/overview', {
        headers: { Authorization: `Bearer ${activeToken}` },
      });
      if (res.status === 401) {
        setToken(null);
        setOverview(null);
        setAuthError('Session expired. Please sign in again.');
        return;
      }
      if (!res.ok) {
        setDataError('Failed to load live dashboard data.');
        return;
      }
      const payload = (await res.json()) as AdminOverview;
      setOverview(payload);
      setDataError(null);
    } catch {
      setDataError('Unable to reach server.');
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    if (!token) return;
    fetchOverview(token);
    const id = window.setInterval(() => {
      fetchOverview(token);
    }, 3000);
    return () => window.clearInterval(id);
  }, [token, fetchOverview]);

  const handleSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (password.trim().length < 6) {
      setAuthError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setAuthError('Passwords do not match.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/admin/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Could not claim admin password.');
        return;
      }
      setAuthStatus({ loaded: true, configured: true, source: 'claimed' });
      setToken(data.token);
      setPassword('');
      setConfirmPassword('');
    } catch {
      setAuthError('Network error while setting up admin password.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setSubmitting(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Invalid password.');
        return;
      }
      setToken(data.token);
      setPassword('');
    } catch {
      setAuthError('Network error while signing in.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = async () => {
    if (token) {
      await fetch('/api/admin/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => {});
    }
    setToken(null);
    setOverview(null);
  };

  const handleReportAction = async (reportId: string, action: 'dismiss' | 'ban') => {
    if (!token) return;
    const res = await fetch(`/api/admin/reports/${encodeURIComponent(reportId)}/action`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ action }),
    });
    if (res.ok) {
      fetchOverview(token);
    }
  };

  const handleUnban = async (targetHash: string) => {
    if (!token) return;
    const res = await fetch('/api/admin/unban', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ targetHash }),
    });
    if (res.ok) {
      fetchOverview(token);
    }
  };

  if (!token) {
    const needsSetup = authStatus.loaded && !authStatus.configured;
    return (
      <div className="flex min-h-screen flex-col bg-[#F8F7FC] text-[#171226] dark:bg-[#0E0A18] dark:text-[#F4F1FA]">
        <header className="flex h-16 items-center justify-between border-b border-[#171226]/10 bg-white px-6 dark:border-[#F4F1FA]/10 dark:bg-[#120D1F]">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-2 text-sm font-medium text-[#524B68] hover:text-[#171226] dark:text-[#AEA5C6] dark:hover:text-[#F4F1FA] cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Home</span>
          </button>
          <div className="inline-flex items-center gap-2 font-display text-lg font-bold">
            <BrandMark className="h-6 w-6" />
            <span>Admin Console</span>
          </div>
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label="Toggle theme"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#171226]/12 dark:border-[#F4F1FA]/14 cursor-pointer"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </header>

        <main className="flex flex-1 items-center justify-center px-4 py-12">
          <div className="w-full max-w-md rounded-2xl border border-[#171226]/10 bg-white p-7 shadow-sm dark:border-[#F4F1FA]/10 dark:bg-[#151022]">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-700/10 text-violet-700 dark:bg-fuchsia-500/15 dark:text-fuchsia-300">
              <Lock className="h-5 w-5" />
            </div>

            <h1 className="mt-4 font-display text-2xl font-bold">
              {needsSetup ? 'Set up Admin Password' : 'Admin Sign In'}
            </h1>
            <p className="mt-1.5 text-sm text-[#524B68] dark:text-[#AEA5C6]">
              {needsSetup
                ? 'No ADMIN_PASSCODE secret is set yet. Create a temporary admin password to unlock moderation controls, or configure ADMIN_PASSCODE in Secrets.'
                : 'Enter your server admin password to view live stats, waiting queues, and moderation reports.'}
            </p>

            <form onSubmit={needsSetup ? handleSetup : handleLogin} className="mt-6 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#524B68] dark:text-[#AEA5C6]">
                  {needsSetup ? 'New admin password (min 6 characters)' : 'Admin password'}
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-lg border border-[#171226]/15 bg-[#F8F7FC] px-3.5 py-2.5 text-sm outline-none focus:border-violet-600 dark:border-[#F4F1FA]/15 dark:bg-[#1D1630] dark:focus:border-fuchsia-400"
                  placeholder="••••••••"
                />
              </div>

              {needsSetup && (
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#524B68] dark:text-[#AEA5C6]">
                    Confirm password
                  </label>
                  <input
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full rounded-lg border border-[#171226]/15 bg-[#F8F7FC] px-3.5 py-2.5 text-sm outline-none focus:border-violet-600 dark:border-[#F4F1FA]/15 dark:bg-[#1D1630] dark:focus:border-fuchsia-400"
                    placeholder="••••••••"
                  />
                </div>
              )}

              {authError && (
                <p className="text-xs font-medium text-rose-600 dark:text-rose-400">{authError}</p>
              )}

              <button
                type="submit"
                disabled={!authStatus.loaded || submitting}
                className="w-full rounded-xl bg-gradient-to-r from-violet-700 to-fuchsia-600 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-92 disabled:opacity-50 cursor-pointer"
              >
                {submitting
                  ? 'Please wait…'
                  : needsSetup
                    ? 'Claim Admin Access'
                    : 'Sign In'}
              </button>
            </form>
          </div>
        </main>
      </div>
    );
  }

  const statCards = overview
    ? [
        { label: 'Total Online', value: overview.stats.totalOnline },
        { label: 'Male Online', value: overview.stats.maleOnline },
        { label: 'Female Online', value: overview.stats.femaleOnline },
        { label: 'Waiting Male', value: overview.stats.waitingMale },
        { label: 'Waiting Female', value: overview.stats.waitingFemale },
        { label: 'Active Chats', value: overview.stats.activeChats },
      ]
    : [];

  return (
    <div className="min-h-screen bg-[#F8F7FC] text-[#171226] dark:bg-[#0E0A18] dark:text-[#F4F1FA]">
      <header className="sticky top-0 z-30 border-b border-[#171226]/10 bg-white/95 backdrop-blur-md dark:border-[#F4F1FA]/10 dark:bg-[#120D1F]/95">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBackHome}
              className="flex h-9 w-9 items-center justify-center rounded-lg text-[#524B68] hover:bg-violet-50 dark:text-[#AEA5C6] dark:hover:bg-[#1E1630] cursor-pointer"
              aria-label="Back to home"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <div className="flex items-center gap-2 font-display text-lg font-bold">
              <BrandMark className="h-6 w-6" />
              <span>AJaira ALAP Admin</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => fetchOverview(token)}
              aria-label="Refresh dashboard"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#171226]/12 px-3 text-xs font-medium hover:bg-violet-50 dark:border-[#F4F1FA]/14 dark:hover:bg-[#1E1630] cursor-pointer"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loadingData ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label="Toggle theme"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#171226]/12 dark:border-[#F4F1FA]/14 cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#171226] px-3 text-xs font-medium text-white hover:opacity-90 dark:bg-[#F4F1FA] dark:text-[#120D1F] cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-6 py-8">
        {dataError && (
          <div className="rounded-xl border border-rose-500/30 bg-rose-50 px-4 py-3 text-xs text-rose-700 dark:bg-rose-950/40 dark:text-rose-200">
            {dataError}
          </div>
        )}

        {/* Live Counters */}
        <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {statCards.map((card) => (
            <div
              key={card.label}
              className="rounded-xl border border-[#171226]/10 bg-white p-4 dark:border-[#F4F1FA]/10 dark:bg-[#151022]"
            >
              <p className="text-xs text-[#655D7A] dark:text-[#9A90B3]">{card.label}</p>
              <p className="mt-1 font-mono text-2xl font-semibold tabular-nums">{card.value}</p>
            </div>
          ))}
        </section>

        {/* Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#171226]/10 pb-3 dark:border-[#F4F1FA]/10">
          <div className="flex items-center gap-1 rounded-lg bg-[#ECE7F6] p-1 dark:bg-[#1B142B]">
            <button
              type="button"
              onClick={() => setActiveTab('overview')}
              className={`rounded-md px-3.5 py-1.5 text-xs font-semibold cursor-pointer ${
                activeTab === 'overview'
                  ? 'bg-white text-[#171226] shadow-xs dark:bg-[#2C2245] dark:text-white'
                  : 'text-[#524B68] dark:text-[#AEA5C6]'
              }`}
            >
              Live Rooms &amp; Queue
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('reports')}
              className={`rounded-md px-3.5 py-1.5 text-xs font-semibold cursor-pointer ${
                activeTab === 'reports'
                  ? 'bg-white text-[#171226] shadow-xs dark:bg-[#2C2245] dark:text-white'
                  : 'text-[#524B68] dark:text-[#AEA5C6]'
              }`}
            >
              Reports ({overview?.reports.filter((r) => r.status === 'open').length || 0})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('bans')}
              className={`rounded-md px-3.5 py-1.5 text-xs font-semibold cursor-pointer ${
                activeTab === 'bans'
                  ? 'bg-white text-[#171226] shadow-xs dark:bg-[#2C2245] dark:text-white'
                  : 'text-[#524B68] dark:text-[#AEA5C6]'
              }`}
            >
              Bans ({overview?.bans.length || 0})
            </button>
          </div>

          {overview && (
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-[#655D7A] tabular-nums dark:text-[#9A90B3]">
              <span>Peak: {overview.totals.peakOnline}</span>
              <span>·</span>
              <span>Matches: {overview.totals.totalMatches}</span>
              <span>·</span>
              <span>Uptime: {formatUptime(overview.health.uptimeSeconds)}</span>
              <span>·</span>
              <span>RAM: {overview.health.memoryMb} MB</span>
            </div>
          )}
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && overview && (
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-xl border border-[#171226]/10 bg-white p-5 dark:border-[#F4F1FA]/10 dark:bg-[#151022]">
              <h2 className="font-display text-base font-semibold">
                Waiting Queue ({overview.queue.length})
              </h2>
              {overview.queue.length === 0 ? (
                <p className="mt-4 text-sm text-[#655D7A] dark:text-[#9A90B3]">
                  Nobody is currently waiting in the queue.
                </p>
              ) : (
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-[#171226]/10 text-[#655D7A] dark:border-[#F4F1FA]/10 dark:text-[#9A90B3]">
                      <tr>
                        <th className="py-2 pr-3 font-medium">Gender</th>
                        <th className="py-2 pr-3 font-medium">Region</th>
                        <th className="py-2 pr-3 font-medium">Wait</th>
                        <th className="py-2 font-medium">Mode</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#171226]/6 dark:divide-[#F4F1FA]/6">
                      {overview.queue.map((q, idx) => (
                        <tr key={idx}>
                          <td className="py-2.5 pr-3 capitalize">{q.gender || 'unspecified'}</td>
                          <td className="py-2.5 pr-3 capitalize">{q.region}</td>
                          <td className="py-2.5 pr-3 font-mono tabular-nums">{q.waitSeconds}s</td>
                          <td className="py-2.5">
                            {q.inviteOnly
                              ? 'Private Invite'
                              : q.priorityActive
                                ? '12s Priority'
                                : 'Expanded'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="rounded-xl border border-[#171226]/10 bg-white p-5 dark:border-[#F4F1FA]/10 dark:bg-[#151022]">
              <h2 className="font-display text-base font-semibold">
                Active Chat Rooms ({overview.rooms.length})
              </h2>
              <p className="mt-1 text-xs text-[#655D7A] dark:text-[#9A90B3]">
                Limited metadata only — chat messages are never visible to admins.
              </p>
              {overview.rooms.length === 0 ? (
                <p className="mt-4 text-sm text-[#655D7A] dark:text-[#9A90B3]">
                  No active chat rooms right now.
                </p>
              ) : (
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-[#171226]/10 text-[#655D7A] dark:border-[#F4F1FA]/10 dark:text-[#9A90B3]">
                      <tr>
                        <th className="py-2 pr-3 font-medium">Room</th>
                        <th className="py-2 pr-3 font-medium">Pairing</th>
                        <th className="py-2 pr-3 font-medium">Region</th>
                        <th className="py-2 font-medium">Msgs</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#171226]/6 dark:divide-[#F4F1FA]/6">
                      {overview.rooms.map((r) => (
                        <tr key={r.id}>
                          <td className="py-2.5 pr-3 font-mono">{r.id}</td>
                          <td className="py-2.5 pr-3 capitalize">
                            {r.genders[0] || '?'} + {r.genders[1] || '?'}
                          </td>
                          <td className="py-2.5 pr-3 capitalize">{r.region}</td>
                          <td className="py-2.5 font-mono tabular-nums">{r.messageCount}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Reports Tab */}
        {activeTab === 'reports' && overview && (
          <div className="rounded-xl border border-[#171226]/10 bg-white p-5 dark:border-[#F4F1FA]/10 dark:bg-[#151022]">
            <h2 className="font-display text-base font-semibold">Moderation Reports</h2>
            {overview.reports.length === 0 ? (
              <div className="flex flex-col items-center py-10 text-center text-[#655D7A] dark:text-[#9A90B3]">
                <ShieldCheck className="h-7 w-7 text-emerald-600 dark:text-emerald-400" />
                <p className="mt-2 text-sm">No reports submitted yet.</p>
              </div>
            ) : (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-[#171226]/10 text-[#655D7A] dark:border-[#F4F1FA]/10 dark:text-[#9A90B3]">
                    <tr>
                      <th className="py-2 pr-3 font-medium">Time</th>
                      <th className="py-2 pr-3 font-medium">Room</th>
                      <th className="py-2 pr-3 font-medium">Reason</th>
                      <th className="py-2 pr-3 font-medium">Session Hash</th>
                      <th className="py-2 pr-3 font-medium">Status</th>
                      <th className="py-2 text-right font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#171226]/6 dark:divide-[#F4F1FA]/6">
                    {overview.reports.map((rep) => (
                      <tr key={rep.id}>
                        <td className="py-3 pr-3 font-mono tabular-nums whitespace-nowrap">
                          {formatClock(rep.createdAt)}
                        </td>
                        <td className="py-3 pr-3 font-mono">{rep.roomId}</td>
                        <td className="py-3 pr-3 capitalize">{rep.reason}</td>
                        <td className="py-3 pr-3 font-mono text-[#655D7A] dark:text-[#9A90B3]">
                          {rep.targetHash.slice(0, 10)}…
                        </td>
                        <td className="py-3 pr-3 capitalize">{rep.status}</td>
                        <td className="py-3 text-right">
                          {rep.status === 'open' ? (
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleReportAction(rep.id, 'dismiss')}
                                className="inline-flex items-center gap-1 rounded-md border border-[#171226]/14 px-2.5 py-1 text-xs font-medium hover:bg-violet-50 dark:border-[#F4F1FA]/14 dark:hover:bg-[#1E1630] cursor-pointer"
                              >
                                <Check className="h-3 w-3" />
                                Dismiss
                              </button>
                              <button
                                type="button"
                                onClick={() => handleReportAction(rep.id, 'ban')}
                                className="inline-flex items-center gap-1 rounded-md bg-rose-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-rose-700 cursor-pointer"
                              >
                                <Ban className="h-3 w-3" />
                                Ban 24h
                              </button>
                            </div>
                          ) : (
                            <span className="text-[#655D7A] dark:text-[#9A90B3]">Resolved</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Bans Tab */}
        {activeTab === 'bans' && overview && (
          <div className="rounded-xl border border-[#171226]/10 bg-white p-5 dark:border-[#F4F1FA]/10 dark:bg-[#151022]">
            <h2 className="font-display text-base font-semibold">Active Session Bans</h2>
            {overview.bans.length === 0 ? (
              <p className="mt-4 text-sm text-[#655D7A] dark:text-[#9A90B3]">
                No sessions are currently banned.
              </p>
            ) : (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-[#171226]/10 text-[#655D7A] dark:border-[#F4F1FA]/10 dark:text-[#9A90B3]">
                    <tr>
                      <th className="py-2 pr-3 font-medium">Session Hash</th>
                      <th className="py-2 pr-3 font-medium">Reason</th>
                      <th className="py-2 pr-3 font-medium">Banned At</th>
                      <th className="py-2 text-right font-medium">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#171226]/6 dark:divide-[#F4F1FA]/6">
                    {overview.bans.map((ban) => (
                      <tr key={ban.targetHash}>
                        <td className="py-3 pr-3 font-mono">{ban.targetHash.slice(0, 12)}…</td>
                        <td className="py-3 pr-3">{ban.reason}</td>
                        <td className="py-3 pr-3 font-mono tabular-nums">
                          {formatClock(ban.bannedAt)}
                        </td>
                        <td className="py-3 text-right">
                          <button
                            type="button"
                            onClick={() => handleUnban(ban.targetHash)}
                            className="rounded-md border border-[#171226]/14 px-2.5 py-1 text-xs font-medium hover:bg-violet-50 dark:border-[#F4F1FA]/14 dark:hover:bg-[#1E1630] cursor-pointer"
                          >
                            Unban
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
