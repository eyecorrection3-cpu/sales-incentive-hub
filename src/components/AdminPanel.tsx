import { useState, useEffect } from 'react';
import { X, Plus, Trash2, Save, Settings, RotateCcw, Shuffle } from 'lucide-react';
import { Agent, Tier, PayoutStatus, AgentInput, supabase } from '@/lib/supabase';
import { formatINR } from '@/lib/format';

interface AdminPanelProps {
  open: boolean;
  onClose: () => void;
  agents: Agent[];
  onSaved: () => void;
}

const TIERS: Tier[] = ['Silver', 'Gold', 'Platinum'];
const STATUSES: PayoutStatus[] = ['Pending', 'Paid'];
const COLORS = [
  'from-amber-400 to-orange-500',
  'from-pink-400 to-rose-500',
  'from-sky-400 to-blue-500',
  'from-emerald-400 to-green-500',
  'from-violet-400 to-purple-500',
  'from-teal-400 to-cyan-500',
  'from-indigo-400 to-blue-600',
  'from-fuchsia-400 to-pink-500',
];

type DealPeriodKey = 'weekly_deals' | 'monthly_deals' | 'last_month_deals';
type AmountPeriodKey = 'weekly_incentive' | 'monthly_incentive' | 'last_month_incentive';

const DEALS_PERIODS: { key: DealPeriodKey; label: string }[] = [
  { key: 'weekly_deals', label: 'Weekly Deals' },
  { key: 'monthly_deals', label: 'Monthly Deals' },
  { key: 'last_month_deals', label: 'Last Month Deals' },
];

const AMOUNT_PERIODS: { key: AmountPeriodKey; label: string }[] = [
  { key: 'weekly_incentive', label: 'Weekly Incentive' },
  { key: 'monthly_incentive', label: 'Monthly Incentive' },
  { key: 'last_month_incentive', label: 'Last Month Incentive' },
];

function toDraft(a: Agent): AgentInput {
  return {
    name: a.name,
    weekly_name: a.weekly_name,
    monthly_name: a.monthly_name,
    last_month_name: a.last_month_name,
    weekly_deals: a.weekly_deals,
    weekly_incentive: Number(a.weekly_incentive),
    monthly_deals: a.monthly_deals,
    monthly_incentive: Number(a.monthly_incentive),
    last_month_deals: a.last_month_deals,
    last_month_incentive: Number(a.last_month_incentive),
    tier: a.tier,
    payout_status: a.payout_status,
    last_month_payout_status: a.last_month_payout_status,
    avatar_color: a.avatar_color,
  };
}

export default function AdminPanel({ open, onClose, agents, onSaved }: AdminPanelProps) {
  const [draftAgents, setDraftAgents] = useState<AgentInput[]>([]);
  const [saving, setSaving] = useState(false);
  const [distributeTotal, setDistributeTotal] = useState('');
  const [distributePeriod, setDistributePeriod] = useState<DealPeriodKey>('monthly_deals');
  const [amountTotal, setAmountTotal] = useState('');
  const [amountPeriod, setAmountPeriod] = useState<AmountPeriodKey>('monthly_incentive');
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setDraftAgents(agents.map(toDraft));
    }
  }, [open, agents]);

  const updateAgent = (idx: number, field: keyof AgentInput, value: string | number) => {
    setDraftAgents((prev) => prev.map((a, i) => (i === idx ? { ...a, [field]: value } : a)));
  };

  const addAgent = () => {
    setDraftAgents((prev) => [
      ...prev,
      {
        name: 'New Rep',
        weekly_name: '', monthly_name: '', last_month_name: '',
        weekly_deals: 0, weekly_incentive: 0,
        monthly_deals: 0, monthly_incentive: 0,
        last_month_deals: 0, last_month_incentive: 0,
        tier: 'Silver', payout_status: 'Pending', last_month_payout_status: 'Paid',
        avatar_color: COLORS[prev.length % COLORS.length],
      },
    ]);
  };

  const removeAgent = (idx: number) => {
    setDraftAgents((prev) => prev.filter((_, i) => i !== idx));
  };

  const resetAgents = () => {
    setDraftAgents(
      agents.map(toDraft)
    );
  };

  const distribute = <K extends DealPeriodKey | AmountPeriodKey>(field: K, total: number, precision: number) => {
    if (!Number.isFinite(total) || total < 0 || draftAgents.length === 0) return;

    const scale = 10 ** precision;
    const totalUnits = Math.round(total * scale);
    const weights = draftAgents.map((_, i) => Math.max(1, draftAgents.length - i));
    const weightSum = weights.reduce((sum, weight) => sum + weight, 0);
    const values = weights.map((weight) => Math.floor((totalUnits * weight) / weightSum));
    let remainder = totalUnits - values.reduce((sum, value) => sum + value, 0);
    let index = 0;

    while (remainder > 0) {
      values[index % values.length] += 1;
      remainder -= 1;
      index += 1;
    }

    setDraftAgents((prev) => prev.map((agent, i) => ({
      ...agent,
      [field]: values[i] / scale,
    })));
  };

  const handleDistributeDeals = () => {
    distribute(distributePeriod, Number(distributeTotal), 0);
  };

  const handleDistributeAmount = () => {
    distribute(amountPeriod, Number(amountTotal), 2);
  };

  const handleDealTotalChange = (value: string) => {
    setDistributeTotal(value);
    if (value !== '') distribute(distributePeriod, Number(value), 0);
  };

  const handleDealPeriodChange = (value: DealPeriodKey) => {
    setDistributePeriod(value);
    if (distributeTotal !== '') distribute(value, Number(distributeTotal), 0);
  };

  const handleAmountTotalChange = (value: string) => {
    setAmountTotal(value);
    if (value !== '') distribute(amountPeriod, Number(value), 2);
  };

  const handleAmountPeriodChange = (value: AmountPeriodKey) => {
    setAmountPeriod(value);
    if (amountTotal !== '') distribute(value, Number(amountTotal), 2);
  };

  const handleSave = async () => {
    setSaving(true);
    setSaveError(null);
    try {
      const existingIds = agents.map((a) => a.id);
      if (existingIds.length > 0) {
        const deleteResult = await supabase.from('agents').delete().in('id', existingIds);
        if (deleteResult.error) throw deleteResult.error;
      }
      if (draftAgents.length > 0) {
        const insertResult = await supabase.from('agents').insert(draftAgents);
        if (insertResult.error) throw insertResult.error;
      }

      onSaved();
      onClose();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Could not save the changes';
      setSaveError(message);
    } finally {
      setSaving(false);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-950/85">
      <div className="relative my-4 w-full max-w-4xl rounded-2xl border border-slate-700/60 bg-slate-900 shadow-2xl sm:my-8">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-700/50 bg-slate-900 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-500/15">
              <Settings className="h-5 w-5 text-sky-400" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">Update Sales Data &amp; Settings</h2>
              <p className="text-xs text-slate-400">Edit agents, incentives, and payouts</p>
            </div>
          </div>
          <button onClick={onClose} className="rounded-xl border border-slate-700 p-2 text-slate-400 transition-colors hover:bg-slate-800 hover:text-white">
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="space-y-5 px-5 py-5">
          {/* Auto-distribute section */}
          <section className="rounded-2xl border border-sky-500/20 bg-gradient-to-br from-sky-500/10 to-slate-800/30 p-4">
            <h3 className="mb-1 flex items-center gap-2 text-sm font-bold text-white">
              <Shuffle className="h-4 w-4 text-sky-400" />
              Smart Auto-Distribution
            </h3>
            <p className="mb-4 text-xs text-slate-400">Enter a total. The exact total is distributed across every rep and applied before you save.</p>

            <div className="grid gap-3 lg:grid-cols-2">
              <div className="rounded-xl border border-sky-500/20 bg-slate-900/40 p-3">
                <p className="mb-3 text-xs font-bold uppercase tracking-wide text-sky-300">Deals Closed</p>
                <div className="grid gap-2 sm:grid-cols-[1fr_auto_auto] sm:items-end">
                  <div>
                    <label className="mb-1.5 block text-[11px] font-semibold text-slate-400">Total deals</label>
                    <input
                      type="number"
                      min="0"
                      value={distributeTotal}
                      onChange={(e) => handleDealTotalChange(e.target.value)}
                      className="w-full rounded-xl border border-slate-700 bg-slate-900/60 px-3 py-2.5 text-sm text-white outline-none focus:border-sky-500"
                      placeholder="e.g. 100"
                    />
                  </div>
                  <select
                    value={distributePeriod}
                    onChange={(e) => handleDealPeriodChange(e.target.value as DealPeriodKey)}
                    className="rounded-xl border border-slate-700 bg-slate-900/60 px-3 py-2.5 text-sm text-white outline-none focus:border-sky-500"
                  >
                    {DEALS_PERIODS.map((period) => <option key={period.key} value={period.key}>{period.label}</option>)}
                  </select>
                  <button
                    onClick={handleDistributeDeals}
                    disabled={!distributeTotal || draftAgents.length === 0}
                    className="flex items-center justify-center gap-2 rounded-xl bg-sky-500 px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-sky-400 disabled:opacity-50"
                  >
                    <Shuffle className="h-4 w-4" /> Apply
                  </button>
                </div>
              </div>

              <div className="rounded-xl border border-amber-500/20 bg-slate-900/40 p-3">
                <p className="mb-3 text-xs font-bold uppercase tracking-wide text-amber-300">Incentive Amount</p>
                <div className="grid gap-2 sm:grid-cols-[1fr_auto_auto] sm:items-end">
                  <div>
                    <label className="mb-1.5 block text-[11px] font-semibold text-slate-400">Total amount (₹)</label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={amountTotal}
                      onChange={(e) => handleAmountTotalChange(e.target.value)}
                      className="w-full rounded-xl border border-slate-700 bg-slate-900/60 px-3 py-2.5 text-sm text-white outline-none focus:border-amber-500"
                      placeholder="e.g. 100000"
                    />
                  </div>
                  <select
                    value={amountPeriod}
                    onChange={(e) => handleAmountPeriodChange(e.target.value as AmountPeriodKey)}
                    className="rounded-xl border border-slate-700 bg-slate-900/60 px-3 py-2.5 text-sm text-white outline-none focus:border-amber-500"
                  >
                    {AMOUNT_PERIODS.map((period) => <option key={period.key} value={period.key}>{period.label}</option>)}
                  </select>
                  <button
                    onClick={handleDistributeAmount}
                    disabled={!amountTotal || draftAgents.length === 0}
                    className="flex items-center justify-center gap-2 rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-bold text-slate-900 transition-colors hover:bg-amber-400 disabled:opacity-50"
                  >
                    <Shuffle className="h-4 w-4" /> Apply
                  </button>
                </div>
              </div>
            </div>
            <p className="mt-3 text-[11px] text-slate-500">Values update automatically while you type. Review each rep below, then click Save Changes to publish everything.</p>
            {saveError && <p className="mt-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-300">Save failed: {saveError}</p>}
          </section>

          {/* Agents section */}
          <section>
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-bold text-white">Sales Executives ({draftAgents.length})</h3>
              <div className="flex gap-2">
                <button onClick={resetAgents} className="flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-300 transition-colors hover:bg-slate-800">
                  <RotateCcw className="h-3.5 w-3.5" /> Reset
                </button>
                <button onClick={addAgent} className="flex items-center gap-1.5 rounded-lg bg-sky-500/15 px-3 py-1.5 text-xs font-semibold text-sky-300 transition-colors hover:bg-sky-500/25">
                  <Plus className="h-3.5 w-3.5" /> Add Rep
                </button>
              </div>
            </div>

            <div className="space-y-3">
              {draftAgents.map((agent, idx) => (
                <div key={idx} className="rounded-xl border border-slate-700/50 bg-slate-800/30 p-3.5">
                  <div className="mb-3 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className={`flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br ${agent.avatar_color} text-xs font-bold text-white`}>
                        {agent.name.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase()}
                      </div>
                      <input
                        type="text"
                        value={agent.name}
                        onChange={(e) => updateAgent(idx, 'name', e.target.value)}
                        className="w-40 rounded-lg border border-slate-700 bg-slate-900/60 px-3 py-1.5 text-sm font-semibold text-white outline-none focus:border-sky-500"
                      />
                    </div>
                    <button onClick={() => removeAgent(idx)} className="rounded-lg border border-rose-500/30 p-1.5 text-rose-400 transition-colors hover:bg-rose-500/10">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mb-3 grid gap-2.5 sm:grid-cols-3">
                    <NameField label="Weekly Name" value={agent.weekly_name} fallback={agent.name} onChange={(v) => updateAgent(idx, 'weekly_name', v)} />
                    <NameField label="Monthly Name" value={agent.monthly_name} fallback={agent.name} onChange={(v) => updateAgent(idx, 'monthly_name', v)} />
                    <NameField label="Last Month Name" value={agent.last_month_name} fallback={agent.name} onChange={(v) => updateAgent(idx, 'last_month_name', v)} />
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4">
                    <Field label="Weekly Deals" value={agent.weekly_deals} onChange={(v) => updateAgent(idx, 'weekly_deals', v)} />
                    <Field label="Weekly Incentive" value={agent.weekly_incentive} onChange={(v) => updateAgent(idx, 'weekly_incentive', v)} prefix="₹" />
                    <Field label="Monthly Deals" value={agent.monthly_deals} onChange={(v) => updateAgent(idx, 'monthly_deals', v)} />
                    <Field label="Monthly Incentive" value={agent.monthly_incentive} onChange={(v) => updateAgent(idx, 'monthly_incentive', v)} prefix="₹" />
                    <Field label="Last Mo. Deals" value={agent.last_month_deals} onChange={(v) => updateAgent(idx, 'last_month_deals', v)} />
                    <Field label="Last Mo. Incentive" value={agent.last_month_incentive} onChange={(v) => updateAgent(idx, 'last_month_incentive', v)} prefix="₹" />
                    <div>
                      <label className="mb-1 block text-[10px] font-bold uppercase tracking-wide text-slate-500">Tier</label>
                      <select value={agent.tier} onChange={(e) => updateAgent(idx, 'tier', e.target.value)} className="w-full rounded-lg border border-slate-700 bg-slate-900/60 px-2 py-1.5 text-xs text-white outline-none focus:border-sky-500">
                        {TIERS.map((t) => <option key={t} value={t}>{t}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-[10px] font-bold uppercase tracking-wide text-slate-500">Cur. Payout</label>
                      <select value={agent.payout_status} onChange={(e) => updateAgent(idx, 'payout_status', e.target.value)} className="w-full rounded-lg border border-slate-700 bg-slate-900/60 px-2 py-1.5 text-xs text-white outline-none focus:border-sky-500">
                        {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 flex items-center justify-between gap-3 border-t border-slate-700/50 bg-slate-900 px-5 py-4">
          <p className="hidden text-xs text-slate-500 sm:block">
            Total monthly incentive: <span className="font-semibold text-emerald-400">{formatINR(draftAgents.reduce((s, a) => s + a.monthly_incentive, 0))}</span>
          </p>
          <div className="flex w-full gap-3 sm:w-auto">
            <button onClick={onClose} className="flex-1 rounded-xl border border-slate-700 px-5 py-2.5 text-sm font-semibold text-slate-300 transition-colors hover:bg-slate-800 sm:flex-none">
              Cancel
            </button>
            <button onClick={handleSave} disabled={saving} className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 px-5 py-2.5 text-sm font-bold text-slate-900 transition-all hover:from-amber-400 hover:to-yellow-400 disabled:opacity-50 sm:flex-none">
              <Save className="h-4 w-4" /> {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function NameField({ label, value, fallback, onChange }: { label: string; value: string; fallback: string; onChange: (v: string) => void }) {
  return (
    <div>
      <label className="mb-1 block text-[10px] font-bold uppercase tracking-wide text-slate-500">{label}</label>
      <input
        type="text"
        value={value}
        placeholder={fallback}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg border border-slate-700 bg-slate-900/60 px-2.5 py-1.5 text-xs text-white outline-none placeholder:text-slate-600 focus:border-sky-500"
      />
    </div>
  );
}

function Field({ label, value, onChange, prefix }: { label: string; value: number; onChange: (v: number) => void; prefix?: string }) {
  return (
    <div>
      <label className="mb-1 block text-[10px] font-bold uppercase tracking-wide text-slate-500">{label}</label>
      <div className="flex items-center rounded-lg border border-slate-700 bg-slate-900/60 focus-within:border-sky-500">
        {prefix && <span className="pl-2 text-xs text-slate-500">{prefix}</span>}
        <input type="number" value={value} onChange={(e) => onChange(Number(e.target.value) || 0)} className="w-full bg-transparent px-2 py-1.5 text-xs text-white outline-none" />
      </div>
    </div>
  );
}
