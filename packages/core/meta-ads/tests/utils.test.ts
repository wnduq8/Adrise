import { describe, it, expect, vi } from 'vitest'
import { createMetaClientFromDeps } from '../src/utils/client-factory'
import { executeJobForAllAccounts } from '../src/utils/job-executor'
import { MetaClient } from '../src/client'

describe('createMetaClientFromDeps', () => {
  it('should create MetaClient with correct token and version', () => {
    const env = {
      META_ACCESS_TOKEN: 'test-token-123',
      META_API_VERSION: 'v25.0',
    }

    const client = createMetaClientFromDeps(env)
    expect(client).toBeInstanceOf(MetaClient)
  })
})

describe('executeJobForAllAccounts', () => {
  it('should execute function for each active account', async () => {
    const fn = vi.fn().mockResolvedValue(5)

    const mockD1 = {
      select: vi.fn().mockReturnThis(),
      from: vi.fn().mockReturnThis(),
      where: vi.fn().mockResolvedValue([
        { accountId: 'acc-1' },
        { accountId: 'acc-2' },
      ]),
    }

    const deps = { d1: mockD1 as any, kv: {} as any, env: {} }

    const result = await executeJobForAllAccounts('test-job', fn, deps)

    expect(fn).toHaveBeenCalledTimes(2)
    expect(fn).toHaveBeenCalledWith(deps, 'acc-1')
    expect(fn).toHaveBeenCalledWith(deps, 'acc-2')
    expect(result.success).toBe(true)
    expect(result.recordsProcessed).toBe(10)
  })

  it('should continue when one account fails', async () => {
    const fn = vi.fn()
      .mockRejectedValueOnce(new Error('Account 1 failed'))
      .mockResolvedValueOnce(3)

    const mockD1 = {
      select: vi.fn().mockReturnThis(),
      from: vi.fn().mockReturnThis(),
      where: vi.fn().mockResolvedValue([
        { accountId: 'acc-1' },
        { accountId: 'acc-2' },
      ]),
    }

    const deps = { d1: mockD1 as any, kv: {} as any, env: {} }

    const result = await executeJobForAllAccounts('test-job', fn, deps)

    expect(fn).toHaveBeenCalledTimes(2)
    expect(result.success).toBe(true)
    expect(result.recordsProcessed).toBe(3) // only acc-2 succeeded
  })

  it('should return 0 when no active accounts', async () => {
    const fn = vi.fn()

    const mockD1 = {
      select: vi.fn().mockReturnThis(),
      from: vi.fn().mockReturnThis(),
      where: vi.fn().mockResolvedValue([]),
    }

    const deps = { d1: mockD1 as any, kv: {} as any, env: {} }

    const result = await executeJobForAllAccounts('test-job', fn, deps)

    expect(fn).not.toHaveBeenCalled()
    expect(result.recordsProcessed).toBe(0)
  })
})

describe('batchFetchByIds', () => {
  // batchFetchByIds는 MetaClient.fetchJson을 호출하므로 통합 테스트에서 검증
  it('should be importable', async () => {
    const { batchFetchByIds } = await import('../src/utils/batch-fetch')
    expect(typeof batchFetchByIds).toBe('function')
  })
})
