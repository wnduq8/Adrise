import type { GreetingOutput } from '@adrise/core-greeting'
import dayjs from 'dayjs'

/**
 * Displays a greeting message with formatted timestamp.
 * @see docs/api.md
 */
export function GreetingDisplay({ greeting }: { greeting: GreetingOutput }) {
  return (
    <div className="rounded-2xl bg-white p-8 shadow-sm ring-1 ring-gray-200">
      <h2 className="text-2xl font-semibold text-gray-900">
        {greeting.message}
      </h2>
      <p className="mt-2 text-sm text-gray-500">
        {dayjs(greeting.timestamp).format('YYYY-MM-DD HH:mm:ss')}
      </p>
    </div>
  )
}
