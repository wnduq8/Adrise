// packages/core/ai-analysis/src/client.ts
import type { AiModel } from '@adrise/core-ai-credits'

export interface ClaudeResponse {
  content: string
  inputTokens: number
  outputTokens: number
  model: string
}

/**
 * Call Claude API via Workers fetch.
 * Returns parsed response with token usage.
 */
export async function callClaude(params: {
  apiKey: string
  model: AiModel
  prompt: string
  maxTokens?: number
  systemPrompt?: string
}): Promise<ClaudeResponse> {
  const { apiKey, model, prompt, maxTokens = 4096, systemPrompt } = params

  const messages: { role: string; content: string }[] = [
    { role: 'user', content: prompt },
  ]

  const body: Record<string, unknown> = {
    model,
    max_tokens: maxTokens,
    messages,
  }

  if (systemPrompt) {
    body.system = systemPrompt
  }

  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 25000)

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'content-type': 'application/json',
    },
    body: JSON.stringify(body),
    signal: controller.signal,
  })

  clearTimeout(timeout)

  if (!response.ok) {
    const errorText = await response.text()
    throw new Error(`Claude API error ${response.status}: ${errorText}`)
  }

  const data = await response.json() as {
    content: { type: string; text: string }[]
    usage: { input_tokens: number; output_tokens: number }
    model: string
  }

  return {
    content: data.content[0]?.text ?? '',
    inputTokens: data.usage.input_tokens,
    outputTokens: data.usage.output_tokens,
    model: data.model,
  }
}
