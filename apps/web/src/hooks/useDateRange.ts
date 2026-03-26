import { createContext, useContext } from 'react'

export interface DateRangeContextValue {
  dateStart: string
  dateEnd: string
}

export const DateRangeContext = createContext<DateRangeContextValue | null>(null)

/** Returns the current dashboard date range, or null if not in dashboard context */
export function useDateRange(): DateRangeContextValue | null {
  return useContext(DateRangeContext)
}
