"use client"

import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabase"
import { getBankQrPublicUrl } from "@/lib/bankQrUrl"
import BankQrModal from "@/app/components/BankQrModal"
import { readCache, writeCache } from "@/lib/cache"

type Bank = {
  id: string
  bank_name: string
  account_name: string | null
  holder_name?: string | null
  qr_code_url: string | null
}

// Fixed, unscoped key -- the QR bank list is the same for every viewer, not
// per-member.
const CACHE_KEY = "scan-to-pay:banks"

// Shared by Dashboard (contributions) and the Borrower hub (repayments) --
// same "in case they lose or forget it" purpose in both places, so it's one
// component rather than two copies of the same fetch/render/modal logic.
// A slim collapsed row rather than an always-expanded card: the first
// version pushed Dashboard's Shortcuts below the fold on real device
// heights, so this only takes ~48px until tapped.
// Renders nothing once loaded if no bank has a QR uploaded yet.
export default function ScanToPayCard() {
  // Seeded from cache so this doesn't blink out and back in every time its
  // parent page (Dashboard, Borrower) remounts on navigation -- previously
  // this always mounted blank for one paint, invisible only because the
  // whole page was behind its own loading skeleton at the same time; now
  // that the rest of the page paints instantly from cache, this component's
  // own blank flash stood out as a visible layout shift.
  const cached = readCache<Bank[]>(CACHE_KEY)
  const [banks, setBanks] = useState<Bank[]>(cached ?? [])
  const [sheetOpen, setSheetOpen] = useState(false)
  const [zoomedBank, setZoomedBank] = useState<Bank | null>(null)

  useEffect(() => {
    let cancelled = false

    supabase
      .from("bank_accounts")
      .select("id, bank_name, account_name, holder_name, qr_code_url")
      .not("qr_code_url", "is", null)
      .eq("is_active", true)
      .order("bank_name")
      .then(({ data }) => {
        if (cancelled) return
        const next = (data as Bank[]) ?? []
        setBanks(next)
        writeCache(CACHE_KEY, next)
      })

    return () => {
      cancelled = true
    }
  }, [])

  if (banks.length === 0) return null

  return (
    <>
      <button
        onClick={() => setSheetOpen(true)}
        className="w-full flex items-center justify-between gap-3 card px-5 py-3.5 mb-6 hover:bg-paper transition-colors"
      >
        <div className="flex items-center gap-2.5">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} className="w-[18px] h-[18px] text-gold shrink-0">
            <rect x="3" y="3" width="7" height="7" rx="1" />
            <rect x="14" y="3" width="7" height="7" rx="1" />
            <rect x="3" y="14" width="7" height="7" rx="1" />
            <path d="M14 14h3v3h-3zM19 14v3M14 19h3M19 19h2v2h-2z" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span className="text-sm font-semibold text-ink">Scan to Pay</span>
        </div>
        <span className="text-ink-soft">›</span>
      </button>

      {sheetOpen && (
        <div
          // bg-black, not bg-ink -- ink is the light foreground color in
          // dark mode, so bg-ink/80 dims the backdrop to near-white there.
          // No backdrop-blur -- `backdrop-filter` on a `position: fixed`
          // element is a known WebKit compositing bug on iOS (see
          // Sheet.tsx); bg-black/80 is opaque enough on its own.
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 p-4"
          onClick={() => setSheetOpen(false)}
        >
          <div
            className="w-full sm:max-w-sm bg-paper-2 border border-hairline rounded-t-xl sm:rounded-md p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="text-[11px] uppercase tracking-wide text-ink-soft font-mono mb-3 text-center">
              Scan to Pay
            </p>
            <div className="flex gap-3">
              {banks.map((bank) => (
                <button
                  key={bank.id}
                  onClick={() => setZoomedBank(bank)}
                  className="flex-1 flex flex-col items-center gap-1.5 bg-paper border border-hairline rounded-md pt-3 pb-2 hover:bg-paper-2 transition-colors"
                >
                  <img
                    src={getBankQrPublicUrl(bank.qr_code_url!)}
                    alt={`${bank.bank_name} QR code`}
                    className="w-20 h-20 object-contain rounded-sm"
                  />
                  {/* One block, so the card's gap doesn't split the two names. */}
                  <span className="flex flex-col items-center leading-tight">
                    <span className="text-[12px] font-semibold text-ink">{bank.bank_name}</span>
                    {(bank.account_name || bank.holder_name) && (
                      <span className="text-[11px] text-ink-soft">{bank.account_name || bank.holder_name}</span>
                    )}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {zoomedBank && (
        <BankQrModal
          title={zoomedBank.account_name || zoomedBank.bank_name}
          url={getBankQrPublicUrl(zoomedBank.qr_code_url!)}
          onClose={() => setZoomedBank(null)}
        />
      )}
    </>
  )
}
