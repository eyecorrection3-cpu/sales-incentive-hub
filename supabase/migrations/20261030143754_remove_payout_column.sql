/*
# Update app_settings: remove last_month_total_payout

## Changes
- Drop the `last_month_total_payout` column from `app_settings` (no longer needed — admin only wants customizable total deals, not payout tracking).
- The `activities` table is no longer used by the frontend but kept for data safety.
*/

ALTER TABLE app_settings DROP COLUMN IF EXISTS last_month_total_payout;
