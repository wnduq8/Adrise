import { useQuery } from '@tanstack/react-query'
import { trpc } from '../trpc/client'

/**
 * Returns the first active ad account's ID.
 * Used by all pages that need accountId for tRPC queries.
 */
export function useActiveAccount() {
  const { data, isLoading, isError } = useQuery(
    trpc.settings.listAccounts.queryOptions(),
  )

  const activeAccount = data?.find((a) => a.isActive)

  return {
    accountId: activeAccount?.accountId ?? null,
    accountName: activeAccount?.name ?? null,
    isLoading,
    isError,
  }
}
