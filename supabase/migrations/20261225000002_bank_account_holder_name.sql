-- Display-only name for accounts that have no account_name. Setting
-- account_name on those would refile their history (balances, interest and
-- distributions are keyed on it); this is only ever shown under the bank name.
set local lock_timeout = '3s';
alter table public.bank_accounts add column holder_name text;
