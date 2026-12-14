/*
# Add period-specific leaderboard names

1. New columns
- `agents.weekly_name` stores the name shown on the weekly leaderboard.
- `agents.monthly_name` stores the name shown on the monthly leaderboard.
- `agents.last_month_name` stores the name shown on the last-month leaderboard.

2. Existing data
- The new fields default to an empty string so all existing agents remain intact.
- The application uses the existing agent name whenever a period-specific name is blank.

3. Security
- The existing RLS, grants, and public/shared leaderboard policies remain unchanged.
- No records are deleted or replaced by this migration.

4. Important notes
- Owners can customize each period's display name independently from the owner panel.
- Public visitors can only read the leaderboard through the existing public read policy.
*/

ALTER TABLE public.agents
  ADD COLUMN IF NOT EXISTS weekly_name text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS monthly_name text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS last_month_name text NOT NULL DEFAULT '';
