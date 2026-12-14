import { Crown, Medal, Award } from 'lucide-react';
import { Agent, Tier, PayoutStatus } from '@/lib/supabase';
import { View } from '@/components/TabNav';
import { formatINR } from '@/lib/format';

interface LeaderboardTableProps {
  agents: Agent[];
  view: View;
}

function rankBadge(rank: number) {
  if (rank === 1) return <Crown className="h-5 w-5 text-amber-500" />;
  if (rank === 2) return <Medal className="h-5 w-5 text-zinc-400" />;
  if (rank === 3) return <Award className="h-5 w-5 text-orange-700" />;
  return <span className="text-sm font-bold text-zinc-400">{rank}</span>;
}

function rankClass(rank: number) {
  return rank <= 3 ? 'animate-blink' : '';
}

function tierBadge(tier: Tier) {
  const styles: Record<Tier, string> = {
    Platinum: 'bg-zinc-900 text-zinc-100 border-zinc-700',
    Gold: 'bg-amber-50 text-amber-800 border-amber-300',
    Silver: 'bg-zinc-100 text-zinc-600 border-zinc-300',
  };
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-bold ${styles[tier]}`}>
      {tier}
    </span>
  );
}

function statusBadge(status: PayoutStatus) {
  if (status === 'Paid') {
    return (
      <div className="rotating-border inline-flex rounded-full p-[1px]">
        <span className="relative inline-flex items-center gap-2 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
          </span>
          Paid
        </span>
      </div>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800">
      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-amber-500" />
      Pending
    </span>
  );
}

function getRowData(agent: Agent, view: View) {
  if (view === 'weekly') {
    return { deals: agent.weekly_deals, incentive: Number(agent.weekly_incentive), status: agent.payout_status };
  }
  if (view === 'monthly') {
    return { deals: agent.monthly_deals, incentive: Number(agent.monthly_incentive), status: agent.payout_status };
  }
  return { deals: agent.last_month_deals, incentive: Number(agent.last_month_incentive), status: agent.last_month_payout_status };
}

function getDisplayName(agent: Agent, view: View) {
  if (view === 'weekly' && agent.weekly_name.trim()) return agent.weekly_name.trim();
  if (view === 'monthly' && agent.monthly_name.trim()) return agent.monthly_name.trim();
  if (view === 'last_month' && agent.last_month_name.trim()) return agent.last_month_name.trim();
  return agent.name;
}

function Avatar({ name, color }: { name: string; color: string }) {
  const initials = name.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase();
  return (
    <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${color} text-sm font-bold text-white shadow-md`}>
      {initials}
    </div>
  );
}

function Amount({ value }: { value: number }) {
  return (
    <div className="flex flex-col items-end">
      <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-400">Incentive</span>
      <span className="shimmer-gold-light text-base font-black tabular-nums sm:text-lg">{formatINR(value)}</span>
    </div>
  );
}

export default function LeaderboardTable({ agents, view }: LeaderboardTableProps) {
  const sorted = [...agents].sort((a, b) => {
    const aData = getRowData(a, view);
    const bData = getRowData(b, view);
    return bData.incentive - aData.incentive;
  });

  const viewLabel =
    view === 'weekly' ? 'This Week' : view === 'monthly' ? 'This Month' : 'Last Month';

  return (
    <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm">
      {/* Desktop table */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full">
          <thead>
            <tr className="border-b border-zinc-200 bg-zinc-50">
              <th className="px-5 py-3.5 text-left text-xs font-bold uppercase tracking-wider text-zinc-500">Rank</th>
              <th className="px-5 py-3.5 text-left text-xs font-bold uppercase tracking-wider text-zinc-500">Agent Name</th>
              <th className="px-5 py-3.5 text-center text-xs font-bold uppercase tracking-wider text-zinc-500">Deals Closed</th>
              <th className="px-5 py-3.5 text-right text-xs font-bold uppercase tracking-wider text-zinc-500">Total Incentive</th>
              <th className="px-5 py-3.5 text-center text-xs font-bold uppercase tracking-wider text-zinc-500">Tier</th>
              <th className="px-5 py-3.5 text-center text-xs font-bold uppercase tracking-wider text-zinc-500">Payout Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100">
            {sorted.map((agent, i) => {
              const row = getRowData(agent, view);
              const rank = i + 1;
              const displayName = getDisplayName(agent, view);
              return (
                <tr key={agent.id} className={`transition-colors hover:bg-zinc-50 ${rank <= 3 ? 'bg-amber-50/50' : ''}`}>
                  <td className="px-5 py-4">
                    <div className={`flex h-8 w-8 items-center justify-center ${rankClass(rank)}`}>{rankBadge(rank)}</div>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <Avatar name={displayName} color={agent.avatar_color} />
                      <span className="font-semibold text-zinc-900">{displayName}</span>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-center">
                    <span className="text-sm font-bold text-zinc-800">{row.deals}</span>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <Amount value={row.incentive} />
                  </td>
                  <td className="px-5 py-4 text-center">{tierBadge(agent.tier)}</td>
                  <td className="px-5 py-4 text-center">{statusBadge(row.status)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <div className="space-y-2.5 p-3 md:hidden">
        <p className="px-1 pb-1 text-xs font-semibold uppercase tracking-wider text-zinc-400">
          {viewLabel} · {sorted.length} reps
        </p>
        {sorted.map((agent, i) => {
          const row = getRowData(agent, view);
          const displayName = getDisplayName(agent, view);
          const rank = i + 1;
          return (
            <div
              key={agent.id}
              className={`rounded-xl border p-3.5 transition-colors ${
                rank <= 3 ? 'border-amber-300 bg-amber-50/60' : 'border-zinc-200 bg-white'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className={`flex h-7 w-7 items-center justify-center ${rankClass(rank)}`}>{rankBadge(rank)}</div>
                  <Avatar name={displayName} color={agent.avatar_color} />
                  <div>
                    <p className="text-sm font-semibold text-zinc-900">{displayName}</p>
                    <div className="mt-1 flex items-center gap-1.5">
                      <span className="text-xs font-bold text-zinc-800">{row.deals}</span>
                      <span className="text-[10px] text-zinc-400">Deals Closed</span>
                    </div>
                  </div>
                </div>
                <Amount value={row.incentive} />
              </div>
              <div className="mt-2.5 flex items-center justify-between pl-9">
                {tierBadge(agent.tier)}
                {statusBadge(row.status)}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
