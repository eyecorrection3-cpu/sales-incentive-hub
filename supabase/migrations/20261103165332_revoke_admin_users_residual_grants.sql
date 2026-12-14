/*
# Remove remaining privileges on admin_users

Signed-in users could still truncate the admin list, and truncation bypasses row rules.

1. Security
- Revoke truncate, references and trigger privileges from the signed-in role on `admin_users`.
- Signed-in users keep only SELECT, restricted by the self-only policy.
*/

REVOKE TRUNCATE, REFERENCES, TRIGGER ON admin_users FROM authenticated;
