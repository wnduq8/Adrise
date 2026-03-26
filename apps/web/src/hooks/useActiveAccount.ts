import { useQuery } from '@tanstack/react-query'
import { trpc } from '../trpc/client'

/**
 * Returns the user's permitted ad accounts.
 * Admin sees all active accounts; others see only assigned accounts.
 */
export function useActiveAccount() {
  const { data, isLoading, isError } = useQuery(
    trpc.users.getMyAccounts.queryOptions(),
  )

  const accounts = data ?? []
  const activeAccount = accounts.find((a) => a.isActive) ?? accounts[0] ?? null

  return {
    accountId: activeAccount?.accountId ?? null,
    accountName: activeAccount?.name ?? null,
    accounts,
    isLoading,
    isError,
  }
}
