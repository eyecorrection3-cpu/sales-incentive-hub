import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Tier = 'Silver' | 'Gold' | 'Platinum';
export type PayoutStatus = 'Pending' | 'Paid';

export interface Agent {
  id: string;
  name: string;
  weekly_name: string;
  monthly_name: string;
  last_month_name: string;
  weekly_deals: number;
  weekly_incentive: number;
  monthly_deals: number;
  monthly_incentive: number;
  last_month_deals: number;
  last_month_incentive: number;
  tier: Tier;
  payout_status: PayoutStatus;
  last_month_payout_status: PayoutStatus;
  avatar_color: string;
  created_at: string;
}

export interface Activity {
  id: string;
  agent_name: string;
  package: string;
  incentive: number;
  created_at: string;
}

export interface AppSettings {
  id: number;
  qr_target_url: string;
  updated_at: string;
}

export interface AgentInput {
  name: string;
  weekly_name: string;
  monthly_name: string;
  last_month_name: string;
  weekly_deals: number;
  weekly_incentive: number;
  monthly_deals: number;
  monthly_incentive: number;
  last_month_deals: number;
  last_month_incentive: number;
  tier: Tier;
  payout_status: PayoutStatus;
  last_month_payout_status: PayoutStatus;
  avatar_color: string;
}
