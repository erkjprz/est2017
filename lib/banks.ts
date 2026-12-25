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
