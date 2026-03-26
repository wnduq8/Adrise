import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react'
import { useQuery } from '@tanstack/react-query'
import { trpc } from '../trpc/client'

interface AccountInfo {
  accountId: string
  name: string
  currency?: string
  isActive?: boolean
}

interface ActiveAccountContextValue {
  /** Currently selected account ID */
  accountId: string | null
  /** Currently selected account name */
  accountName: string | null
  /** All accounts the user has access to */
  accounts: AccountInfo[]
  /** Change the selected account */
  setAccountId: (id: string) => void
  /** Loading state */
  isLoading: boolean
  isError: boolean
}

const ActiveAccountContext = createContext<ActiveAccountContextValue>({
  accountId: null,
  accountName: null,
  accounts: [],
  setAccountId: () => {},
  isLoading: true,
  isError: false,
})

/**
 * Provider that manages the selected ad account globally.
 * Wrap this around DashboardLayout so all pages share the same account.
 */
export function ActiveAccountProvider({ children }: { children: ReactNode }) {
  const { data, isLoading, isError } = useQuery(
    trpc.users.getMyAccounts.queryOptions(),
  )

  const accounts = (data ?? []) as AccountInfo[]
  const [selectedId, setSelectedId] = useState<string | null>(null)

  // Auto-select first account when loaded
  useEffect(() => {
    if (accounts.length > 0 && !selectedId) {
      const active = accounts.find((a) => a.isActive)
      setSelectedId(active?.accountId ?? accounts[0].accountId)
    }
  }, [accounts, selectedId])

  const setAccountId = useCallback((id: string) => {
    setSelectedId(id)
  }, [])

  const currentAccount = accounts.find((a) => a.accountId === selectedId) ?? null

  return (
    <ActiveAccountContext.Provider
      value={{
        accountId: selectedId,
        accountName: currentAccount?.name ?? null,
        accounts,
        setAccountId,
        isLoading,
        isError,
      }}
    >
      {children}
    </ActiveAccountContext.Provider>
  )
}

/**
 * Hook to access the globally selected ad account.
 * Used by dashboard, budget, alerts, and all data-fetching pages.
 */
export function useActiveAccount() {
  return useContext(ActiveAccountContext)
}
