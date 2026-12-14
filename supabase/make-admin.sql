-- Make yourself the administrator.
-- 1. Register on your website first (Account → Registreren).
-- 2. Replace the e-mail address below with yours.
-- 3. Supabase → SQL Editor → New query → paste → Run.

insert into public.profiles (id, email, role)
select id, email, 'admin'
from auth.users
where lower(email) = lower('jouw@email.nl')
on conflict (id) do update set role = 'admin';

-- Check: this should show your e-mail with role = admin
select email, role from public.profiles where role = 'admin';
