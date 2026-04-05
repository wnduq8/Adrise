import { describe, it, expect } from 'vitest'
import { MetaClient, isRetryableMetaError } from '../src/client'
import { AuthError, RateLimitError } from '@adrise/core-collector'

describe('MetaClient', () => {
  it('should construct with default api version', () => {
    const client = new MetaClient({ token: 'test' })
    expect(client).toBeInstanceOf(MetaClient)
  })

  it('should construct with custom api version', () => {
    const client = new MetaClient({ token: 'test', apiVersion: 'v24.0' })
    expect(client).toBeInstanceOf(MetaClient)
  })
})

describe('isRetryableMetaError', () => {
  it('should return true for RateLimitError', () => {
    const error = new RateLimitError('test')
    expect(isRetryableMetaError(error)).toBe(true)
  })

  it('should return false for AuthError', () => {
    const error = new AuthError('test')
    expect(isRetryableMetaError(error)).toBe(false)
  })

  it('should respect retryable flag on error', () => {
    const retryable = new Error('test') as any
    retryable.retryable = true
    expect(isRetryableMetaError(retryable)).toBe(true)

    const nonRetryable = new Error('test') as any
    nonRetryable.retryable = false
    expect(isRetryableMetaError(nonRetryable)).toBe(false)
  })

  it('should return true for unknown errors', () => {
    expect(isRetryableMetaError(new Error('unknown'))).toBe(true)
  })
})
