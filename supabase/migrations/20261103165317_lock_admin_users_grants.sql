/*
# Lock down admin_users privileges

The admin list was created with default table privileges that let the public
and signed-in roles modify it. Only reading one's own admin row is needed.

1. Security
- Revoke all privileges on `admin_users` from the public (anon) role.
- Revoke insert, update and delete from the signed-in role.
- Signed-in users keep SELECT, restricted by the existing self-only policy.
*/

REVOKE ALL ON admin_users FROM anon;
REVOKE INSERT, UPDATE, DELETE ON admin_users FROM authenticated;
