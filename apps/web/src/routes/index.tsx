import { createFileRoute } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { trpc } from '../trpc/client'
import { GreetingDisplay, GreetingForm } from '@egnis/ui-greeting'
import type { GreetingInput } from '@egnis/core-greeting'

export const Route = createFileRoute('/')({
  component: HomePage,
})

function HomePage() {
  const [name, setName] = useState<string>('World')

  const greetingQuery = useQuery(
    trpc.greeting.greet.queryOptions({ name }),
  )

  function handleSubmit(data: GreetingInput) {
    setName(data.name)
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <h1 className="text-4xl font-bold tracking-tight text-gray-900">
            Egnis Marketing
          </h1>
          <p className="mt-2 text-gray-500">
            Cloudflare Workers + TanStack Start + tRPC
          </p>
        </div>

        {greetingQuery.isLoading && (
          <div className="flex justify-center">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" />
          </div>
        )}
        {greetingQuery.error && (
          <div className="rounded-lg bg-red-50 p-4 text-sm text-red-700">
            Error: {greetingQuery.error.message}
          </div>
        )}
        {greetingQuery.data && (
          <GreetingDisplay greeting={greetingQuery.data} />
        )}

        <div className="rounded-2xl bg-white p-8 shadow-sm ring-1 ring-gray-200">
          <h3 className="mb-4 text-lg font-medium text-gray-900">
            Change greeting
          </h3>
          <GreetingForm
            onSubmit={handleSubmit}
            isLoading={greetingQuery.isLoading}
          />
        </div>
      </div>
    </main>
  )
}
