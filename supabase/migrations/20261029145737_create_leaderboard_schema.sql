/*
# Sales & Incentive Leaderboard Schema

## Overview
Creates the data model for the "Rajat Solanki Digital Solutions" Sales & Incentive Hub.
This is a single-tenant, no-auth app — the dashboard is public/shared across the agency team,
so all tables allow `anon` + `authenticated` CRUD.

## Tables

1. `app_settings` (singleton row)
   - `id` (int, primary key, always 1) — enforced single row
   - `qr_target_url` (text) — the URL the dynamic QR code encodes
   - `last_month_total_payout` (numeric) — archived last-month total payout in INR
   - `updated_at` (timestamptz)

2. `agents`
   - `id` (uuid, primary key)
   - `name` (text) — sales rep name
   - `weekly_deals` (int) — website packages closed this week
   - `weekly_incentive` (numeric) — INR incentive earned this week
   - `monthly_deals` (int) — deals closed this month
   - `monthly_incentive` (numeric) — INR incentive earned this month
   - `last_month_deals` (int) — deals closed last month
   - `last_month_incentive` (numeric) — INR incentive earned last month
   - `tier` (text) — Silver | Gold | Platinum
   - `payout_status` (text) — Pending | Paid (applies to current month)
   - `last_month_payout_status` (text) — Pending | Paid (last month)
   - `avatar_color` (text) — tailwind gradient seed for avatar
   - `created_at` (timestamptz)

3. `activities`
   - `id` (uuid, primary key)
   - `agent_name` (text) — who closed the deal
   - `package` (text) — e.g. "Website package"
   - `incentive` (numeric) — INR incentive added
   - `created_at` (timestamptz)

## Security
- RLS enabled on all tables.
- CRUD granted to `anon, authenticated` (no-auth shared dashboard).
- Policies allow all CRUD for `anon, authenticated` since data is intentionally public.
*/

-- App settings (singleton)
CREATE TABLE IF NOT EXISTS app_settings (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  qr_target_url text NOT NULL DEFAULT 'https://bolt.new',
  last_month_total_payout numeric(12,2) NOT NULL DEFAULT 0,
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE app_settings ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON app_settings TO anon, authenticated;

DROP POLICY IF EXISTS "settings_select" ON app_settings;
CREATE POLICY "settings_select" ON app_settings FOR SELECT
  TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "settings_insert" ON app_settings;
CREATE POLICY "settings_insert" ON app_settings FOR INSERT
  TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "settings_update" ON app_settings;
CREATE POLICY "settings_update" ON app_settings FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "settings_delete" ON app_settings;
CREATE POLICY "settings_delete" ON app_settings FOR DELETE
  TO anon, authenticated USING (true);

-- Agents
CREATE TABLE IF NOT EXISTS agents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  weekly_deals integer NOT NULL DEFAULT 0,
  weekly_incentive numeric(12,2) NOT NULL DEFAULT 0,
  monthly_deals integer NOT NULL DEFAULT 0,
  monthly_incentive numeric(12,2) NOT NULL DEFAULT 0,
  last_month_deals integer NOT NULL DEFAULT 0,
  last_month_incentive numeric(12,2) NOT NULL DEFAULT 0,
  tier text NOT NULL DEFAULT 'Silver',
  payout_status text NOT NULL DEFAULT 'Pending',
  last_month_payout_status text NOT NULL DEFAULT 'Paid',
  avatar_color text NOT NULL DEFAULT 'from-amber-400 to-orange-500',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE agents ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON agents TO anon, authenticated;

DROP POLICY IF EXISTS "agents_select" ON agents;
CREATE POLICY "agents_select" ON agents FOR SELECT
  TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "agents_insert" ON agents;
CREATE POLICY "agents_insert" ON agents FOR INSERT
  TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "agents_update" ON agents;
CREATE POLICY "agents_update" ON agents FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "agents_delete" ON agents;
CREATE POLICY "agents_delete" ON agents FOR DELETE
  TO anon, authenticated USING (true);

-- Activities (live feed)
CREATE TABLE IF NOT EXISTS activities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  agent_name text NOT NULL,
  package text NOT NULL DEFAULT 'Website package',
  incentive numeric(12,2) NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE activities ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON activities TO anon, authenticated;

DROP POLICY IF EXISTS "activities_select" ON activities;
CREATE POLICY "activities_select" ON activities FOR SELECT
  TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "activities_insert" ON activities;
CREATE POLICY "activities_insert" ON activities FOR INSERT
  TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "activities_update" ON activities;
CREATE POLICY "activities_update" ON activities FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "activities_delete" ON activities;
CREATE POLICY "activities_delete" ON activities FOR DELETE
  TO anon, authenticated USING (true);

-- Seed: settings singleton
INSERT INTO app_settings (id, qr_target_url, last_month_total_payout)
VALUES (1, 'https://bolt.new', 184500)
ON CONFLICT (id) DO NOTHING;

-- Seed: agents
INSERT INTO agents (name, weekly_deals, weekly_incentive, monthly_deals, monthly_incentive, last_month_deals, last_month_incentive, tier, payout_status, last_month_payout_status, avatar_color) VALUES
('Rahul Verma', 8, 12000, 24, 36000, 19, 28500, 'Platinum', 'Pending', 'Paid', 'from-amber-400 to-orange-500'),
('Priya Sharma', 6, 9000, 21, 31500, 17, 25500, 'Platinum', 'Pending', 'Paid', 'from-pink-400 to-rose-500'),
('Amit Patel', 5, 7500, 18, 27000, 14, 21000, 'Gold', 'Pending', 'Paid', 'from-sky-400 to-blue-500'),
('Sneha Gupta', 4, 6000, 15, 22500, 12, 18000, 'Gold', 'Pending', 'Paid', 'from-emerald-400 to-green-500'),
('Karan Mehta', 3, 4500, 12, 18000, 10, 15000, 'Gold', 'Pending', 'Paid', 'from-violet-400 to-purple-500'),
('Divya Nair', 3, 4500, 10, 15000, 8, 12000, 'Silver', 'Pending', 'Paid', 'from-teal-400 to-cyan-500'),
('Rohan Singh', 2, 3000, 9, 13500, 7, 10500, 'Silver', 'Pending', 'Paid', 'from-indigo-400 to-blue-600'),
('Ananya Reddy', 2, 3000, 7, 10500, 6, 9000, 'Silver', 'Pending', 'Paid', 'from-fuchsia-400 to-pink-500'),
('Vikram Joshi', 1, 1500, 5, 7500, 4, 6000, 'Silver', 'Pending', 'Paid', 'from-lime-400 to-green-500'),
('Neha Kapoor', 1, 1500, 4, 6000, 3, 4500, 'Silver', 'Pending', 'Paid', 'from-orange-400 to-red-500')
ON CONFLICT DO NOTHING;

-- Seed: activities
INSERT INTO activities (agent_name, package, incentive, created_at) VALUES
('Rahul V.', 'Website package', 1500, now() - interval '2 minutes'),
('Priya S.', 'E-commerce package', 2000, now() - interval '8 minutes'),
('Amit P.', 'Website package', 1500, now() - interval '15 minutes'),
('Sneha G.', 'SEO + Website bundle', 2500, now() - interval '25 minutes'),
('Karan M.', 'Landing page package', 1000, now() - interval '40 minutes'),
('Divya N.', 'Website package', 1500, now() - interval '55 minutes'),
('Rohan S.', 'Social media kit', 800, now() - interval '70 minutes'),
('Ananya R.', 'Website package', 1500, now() - interval '90 minutes')
ON CONFLICT DO NOTHING;
