import { Calendar, CalendarDays, History } from 'lucide-react';

export type View = 'weekly' | 'monthly' | 'last_month';

interface TabNavProps {
  view: View;
  onChange: (v: View) => void;
}

const tabs: { id: View; label: string; icon: React.ReactNode }[] = [
  { id: 'weekly', label: 'Weekly Leaderboard', icon: <Calendar className="h-4 w-4" /> },
  { id: 'monthly', label: 'Current Month', icon: <CalendarDays className="h-4 w-4" /> },
  { id: 'last_month', label: 'Last Month Payouts', icon: <History className="h-4 w-4" /> },
];

export default function TabNav({ view, onChange }: TabNavProps) {
  return (
    <div className="flex gap-1.5 overflow-x-auto rounded-2xl border border-zinc-200 bg-white p-1.5 shadow-sm sm:gap-2">
      {tabs.map((tab) => {
        const active = view === tab.id;
        return (
          <button
            key={tab.id}
            onClick={() => onChange(tab.id)}
            className={`flex shrink-0 items-center gap-2 rounded-xl px-3 py-2.5 text-xs font-semibold transition-all sm:px-4 sm:text-sm ${
              active
                ? 'bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-900 shadow-lg shadow-amber-500/25'
                : 'text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900'
            }`}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        );
      })}
    </div>
  );
}
