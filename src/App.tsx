import { useState, useEffect, useCallback } from 'react';
import { Lock, LogOut } from 'lucide-react';
import { supabase, Agent } from '@/lib/supabase';
import { useAuth } from '@/lib/useAuth';
import Header from '@/components/Header';
import ActivityTicker from '@/components/ActivityTicker';
import QRCard from '@/components/QRCard';
import TabNav, { View } from '@/components/TabNav';
import LeaderboardTable from '@/components/LeaderboardTable';
import AdminPanel from '@/components/AdminPanel';
import LoginModal from '@/components/LoginModal';

export default function App() {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [view, setView] = useState<View>('weekly');
  const [adminOpen, setAdminOpen] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const { isAdmin, signIn, signOut } = useAuth();

  const liveUrl = typeof window !== 'undefined'
    ? `${window.location.origin}${window.location.pathname}`
    : 'https://bolt.new';

  const fetchData = useCallback(async () => {
    try {
      const agentsRes = await supabase.from('agents').select('*').order('created_at', { ascending: true });

      if (agentsRes.error) throw agentsRes.error;

      setAgents(agentsRes.data ?? []);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to load data';
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleAdminClick = () => {
    if (isAdmin) {
      setAdminOpen(true);
    } else {
      setLoginOpen(true);
    }
  };

  const handleSignIn = async (email: string, password: string) => {
    const { data, error } = await signIn(email, password);
    if (error) return { error: error.message };

    const userId = data.user?.id;
    const { data: adminRow, error: adminError } = userId
      ? await supabase.from('admin_users').select('user_id').eq('user_id', userId).maybeSingle()
      : { data: null, error: null };

    if (adminError || !adminRow) {
      await signOut();
      return { error: 'This account does not have admin access.' };
    }
    return { error: null };
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-slate-700 border-t-amber-500" />
          <p className="text-sm text-slate-400">Loading leaderboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-100 p-6">
        <div className="max-w-md rounded-2xl border border-rose-200 bg-white p-6 text-center shadow-sm">
          <p className="text-sm font-semibold text-rose-700">Couldn't load the dashboard</p>
          <p className="mt-1 text-xs text-rose-600/80">{error}</p>
          <button onClick={fetchData} className="mt-4 rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white">
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-100">
      <section className="bg-slate-950 px-4 pb-16 pt-5 sm:px-6 sm:pb-20 sm:pt-8">
        <div className="mx-auto max-w-7xl">
          <div className="mb-5 flex items-center justify-end gap-2 sm:mb-6">
            {isAdmin && (
              <button
                onClick={signOut}
                className="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-300 transition-all hover:border-rose-500/50 hover:text-rose-300 sm:text-sm"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            )}
            <button
              onClick={handleAdminClick}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-700 bg-slate-800 text-slate-200 transition-all hover:border-amber-500/50 hover:bg-slate-700"
              title="Admin sign in"
              aria-label="Admin sign in"
            >
              <Lock className="h-4 w-4 text-amber-400" />
            </button>
          </div>

          <Header />
        </div>
      </section>

      <div className="relative mx-auto -mt-10 max-w-7xl space-y-5 px-4 pb-10 sm:-mt-12 sm:px-6">
        <ActivityTicker />

        <TabNav view={view} onChange={setView} />

        {isAdmin && (
          <QRCard targetUrl={liveUrl} />
        )}

        <LeaderboardTable agents={agents} view={view} />

        <footer className="pt-4 text-center">
          <p className="text-xs text-zinc-500">
            Digital Solutions &middot; Sales &amp; Incentive Hub
          </p>
        </footer>
      </div>

      <LoginModal
        open={loginOpen}
        onClose={() => setLoginOpen(false)}
        onSignIn={handleSignIn}
      />

      <AdminPanel
        open={adminOpen && isAdmin}
        onClose={() => setAdminOpen(false)}
        agents={agents}
        onSaved={fetchData}
      />
    </div>
  );
}
