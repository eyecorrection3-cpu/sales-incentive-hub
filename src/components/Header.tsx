import { Sparkles } from 'lucide-react';

export default function Header() {
  return (
    <header className="relative overflow-hidden rounded-3xl border border-amber-500/20 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-4 shadow-xl shadow-slate-950/40 sm:p-6">
      <div className="relative mb-5 flex items-center justify-center gap-2.5 border-b border-amber-500/15 pb-4 text-center">
        <Sparkles className="h-4 w-4 shrink-0 text-amber-300" />
        <p className="shimmer-text text-sm font-bold tracking-wide sm:text-lg">
          Hum employee nahi, business partner ki tarah rakhte hain—jitna bada kaam, utna bada paisa!
        </p>
        <Sparkles className="hidden h-4 w-4 shrink-0 text-amber-300 sm:block" />
      </div>

      <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <div className="rotating-border shrink-0 rounded-2xl p-[2px]">
          <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-[14px] bg-[#b7a493] shadow-xl shadow-black/20 sm:h-24 sm:w-24">
            <img src="/logo.png" alt="Rajat Solanki Digital Solutions logo" className="h-full w-full object-contain" />
          </div>
          </div>
          <div>
            <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.22em] text-amber-400 sm:text-xs">Sales &amp; Incentive Hub</p>
            <h1 className="shimmer-text text-xl font-black leading-tight tracking-tight sm:text-3xl">Rajat Solanki</h1>
            <p className="mt-1 text-xs font-semibold tracking-[0.15em] text-slate-300 sm:text-sm">DIGITAL SOLUTIONS</p>
            <p className="mt-2 text-xs text-slate-400">Grow your brand. Digitally.</p>
          </div>
        </div>

        <div className="rotating-border self-start rounded-full p-[1.5px] sm:self-center">
        <div className="flex items-center gap-2 rounded-full bg-slate-900 px-3 py-2 sm:px-4">
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
          </span>
          <span className="text-xs font-semibold text-emerald-300">Live Dashboard</span>
        </div>
        </div>
      </div>
    </header>
  );
}
