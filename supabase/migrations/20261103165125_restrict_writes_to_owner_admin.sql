/*
# Restrict leaderboard data writes to the owner only

Until now the public (anonymous) role could insert, update and delete agents,
activities and app settings. The admin lock was only enforced in the browser,
so anyone with the site's public key could change the leaderboard.

1. New Tables
- `admin_users`: list of user accounts allowed to manage the dashboard.
  Holds one row: the owner's account id, looked up from the owner's email.

2. Security
- Enable RLS on `admin_users`. Each signed-in user can read only their own row.
  No client writes are allowed.
- `agents`, `activities`, `app_settings`: anyone (including visitors) can read.
  Insert, update and delete are allowed only for accounts listed in `admin_users`.
- Anonymous role loses all write privileges on these tables.

3. Important Notes
- The owner's account must already exist (it does). If the owner's account is
  ever recreated, add its new id to `admin_users`.
*/

CREATE TABLE IF NOT EXISTS admin_users (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;

INSERT INTO admin_users (user_id)
SELECT id FROM auth.users WHERE email = 'rajatsolanki16697@gmail.com'
ON CONFLICT (user_id) DO NOTHING;

GRANT SELECT ON admin_users TO authenticated;

DROP POLICY IF EXISTS "admin_users_select_self" ON admin_users;
CREATE POLICY "admin_users_select_self" ON admin_users FOR SELECT
  TO authenticated USING (user_id = auth.uid());

REVOKE INSERT, UPDATE, DELETE, SELECT ON agents FROM anon, authenticated;
REVOKE INSERT, UPDATE, DELETE, SELECT ON activities FROM anon, authenticated;
REVOKE INSERT, UPDATE, DELETE, SELECT ON app_settings FROM anon, authenticated;

GRANT SELECT ON agents, activities, app_settings TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON agents, activities, app_settings TO authenticated;

DROP POLICY IF EXISTS "agents_select" ON agents;
DROP POLICY IF EXISTS "agents_insert" ON agents;
DROP POLICY IF EXISTS "agents_update" ON agents;
DROP POLICY IF EXISTS "agents_delete" ON agents;
CREATE POLICY "agents_select" ON agents FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "agents_insert" ON agents FOR INSERT TO authenticated WITH CHECK (EXISTS (SELECT 1 FROM admin_users WHERE admin_users.user_id = auth.uid()));
CREATE POLICY "agents_update" ON agents FOR UPDATE TO authenticated USING (EXISTS (SELECT 1 FROM admin_users WHERE admin_users.user_id = auth.uid())) WITH CHECK (EXISTS (SELECT 1 FROM admin_users WHERE admin_users.user_id = auth.uid()));
CREATE POLICY "agents_delete" ON agents FOR DELETE TO authenticated USING (EXISTS (SELECT 1 FROM admin_users WHERE admin_users.user_id = auth.uid()));

DROP POLICY IF EXISTS "activities_select" ON activities;
DROP POLICY IF EXISTS "activities_insert" ON activities;
DROP POLICY IF EXISTS "activities_update" ON activities;
DROP POLICY IF EXISTS "activities_delete" ON activities;
CREATE POLICY "activities_select" ON activities FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "activities_insert" ON activities FOR INSERT TO authenticated WITH CHECK (EXISTS (SELECT 1 FROM admin_users WHERE admin_users.user_id = auth.uid()));
CREATE POLICY "activities_update" ON activities FOR UPDATE TO authenticated USING (EXISTS (SELECT 1 FROM admin_users WHERE admin_users.user_id = auth.uid())) WITH CHECK (EXISTS (SELECT 1 FROM admin_users WHERE admin_users.user_id = auth.uid()));
CREATE POLICY "activities_delete" ON activities FOR DELETE TO authenticated USING (EXISTS (SELECT 1 FROM admin_users WHERE admin_users.user_id = auth.uid()));

DROP POLICY IF EXISTS "settings_select" ON app_settings;
DROP POLICY IF EXISTS "settings_insert" ON app_settings;
DROP POLICY IF EXISTS "settings_update" ON app_settings;
DROP POLICY IF EXISTS "settings_delete" ON app_settings;
CREATE POLICY "settings_select" ON app_settings FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "settings_insert" ON app_settings FOR INSERT TO authenticated WITH CHECK (EXISTS (SELECT 1 FROM admin_users WHERE admin_users.user_id = auth.uid()));
CREATE POLICY "settings_update" ON app_settings FOR UPDATE TO authenticated USING (EXISTS (SELECT 1 FROM admin_users WHERE admin_users.user_id = auth.uid())) WITH CHECK (EXISTS (SELECT 1 FROM admin_users WHERE admin_users.user_id = auth.uid()));
CREATE POLICY "settings_delete" ON app_settings FOR DELETE TO authenticated USING (EXISTS (SELECT 1 FROM admin_users WHERE admin_users.user_id = auth.uid()));
