/** Slack attachment 타입. */
export interface SlackAttachment {
  color?: string
  title?: string
  text?: string
  fields?: { title: string; value: string; short?: boolean }[]
  footer?: string
  image_url?: string
  ts?: number
}

/** Slack webhook 메시지 옵션. */
export interface SlackMessageOptions {
  text: string
  attachments?: SlackAttachment[]
}

const IT_WEBHOOK_URL = 'REDACTED_SLACK_WEBHOOK'

/** IT 팀 슬랙 채널로 메시지 전송. */
export const sendItSlackMessage = async ({ text, attachments }: SlackMessageOptions): Promise<string> => {
  return sendSlackMessage(IT_WEBHOOK_URL, { text, attachments })
}

/** 지정 Webhook URL로 슬랙 메시지 전송 (Incoming Webhook 방식). */
export const sendSlackMessage = async (webhookUrl: string, { text, attachments }: SlackMessageOptions): Promise<string> => {
  const res = await fetch(webhookUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, attachments }),
  })
  return await res.text()
}

/** Bot Token으로 특정 채널에 슬랙 메시지 전송 (Slack Web API 방식). */
export const sendSlackBotMessage = async (
  botToken: string,
  channelId: string,
  { text, attachments }: SlackMessageOptions,
): Promise<{ ok: boolean; error?: string }> => {
  const res = await fetch('https://slack.com/api/chat.postMessage', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${botToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ channel: channelId, text, attachments, mrkdwn: true }),
  })
  return await res.json() as { ok: boolean; error?: string }
}
