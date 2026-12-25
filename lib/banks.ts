// The name an account's money, interest and distributions are filed under --
// the account name when it has one, so two accounts at the same bank (an old
// "Maya" and a new "Maya - Juan") stay separate. Must match the fallback in
// the v_cash_ledger view.
export function bankKey(account: { bank_name: string; account_name?: string | null }): string {
  return account.account_name || account.bank_name
}

// A closed bank account (handed over to another admin, say) stays in history
// but can't be picked for anything new. keepId keeps the one a record already
// points at in its own dropdown, so editing old rows doesn't blank it.
// A missing is_active (data cached before the column existed) counts as active.
export function selectableBanks<T extends { id: string; is_active?: boolean }>(banks: T[], keepId?: string | null): T[] {
  return banks.filter((b) => b.is_active !== false || b.id === keepId)
}

export function isClosedBank(banks: { id: string; is_active?: boolean }[], id: string | null | undefined): boolean {
  return banks.some((b) => b.id === id && b.is_active === false)
}

// What a bank dropdown shows: just the bank's name, with whose account it is
// added only when the same list has another account at that bank.
export function bankOptionLabel(
  bank: { bank_name: string; account_name?: string | null; holder_name?: string | null },
  listed: { bank_name: string }[]
): string {
  const name = bank.account_name || bank.holder_name
  const shared = listed.filter((b) => b.bank_name === bank.bank_name).length > 1
  return shared && name ? `${bank.bank_name} · ${name}` : bank.bank_name
}

// The same label for a ledger key (bankKey), for places that only have the
// key: the bank's name, plus whose account it is when more than one is open
// there or listed alongside it. A key matching no account stays as it is.
export function bankKeyLabel(
  key: string,
  accounts: { bank_name: string; account_name?: string | null; holder_name?: string | null; is_active?: boolean }[],
  alongside: string[] = []
): string {
  const account = accounts.find((a) => bankKey(a) === key)
  if (!account) return key
  const listed = accounts.filter((a) => a.is_active !== false || alongside.includes(bankKey(a)))
  return bankOptionLabel(account, listed)
}

// A balance to the centavo. Summed ledger amounts can leave a sliver either
// side of zero, which would otherwise print as "-0.00".
export function toCentavos(amount: number | string): number {
  return Math.round(Number(amount) * 100) / 100 || 0
}
