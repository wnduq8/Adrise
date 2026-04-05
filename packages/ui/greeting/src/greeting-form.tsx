import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { greetingSchema, type GreetingInput } from '@adrise/core-greeting'

/**
 * Form for entering a greeting name.
 * Uses react-hook-form with Zod validation from @adrise/core-greeting.
 * @see docs/api.md
 */
export function GreetingForm({
  onSubmit,
  isLoading,
}: {
  onSubmit: (data: GreetingInput) => void
  isLoading?: boolean
}) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<GreetingInput>({
    resolver: zodResolver(greetingSchema),
    defaultValues: { name: '' },
  })

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-2">
        <label htmlFor="name" className="block text-sm font-medium text-gray-700">
          Your Name
        </label>
        <input
          id="name"
          type="text"
          placeholder="Enter your name"
          className="block w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-gray-900 placeholder-gray-400 shadow-sm transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
          {...register('name')}
        />
        {errors.name && (
          <span role="alert" className="text-sm text-red-600">
            {errors.name.message}
          </span>
        )}
      </div>
      <button
        type="submit"
        disabled={isLoading}
        className="inline-flex items-center rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-700 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isLoading ? 'Loading...' : 'Greet Me'}
      </button>
    </form>
  )
}
