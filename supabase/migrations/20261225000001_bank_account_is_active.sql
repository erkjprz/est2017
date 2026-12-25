-- Active/Closed status for bank accounts. A closed account (e.g. one handed
-- over to another admin) is hidden from pickers and scan-to-pay but keeps its
-- history. Additive: every existing row starts active.
set local lock_timeout = '3s';
alter table public.bank_accounts add column is_active boolean not null default true;
