import { defineConfig } from 'drizzle-kit'

// drizzle-kit은 CJS로 변환 실행하므로 __dirname 사용 가능
// @ts-ignore — drizzle-kit CJS 런타임에서 제공
const dir = typeof __dirname !== 'undefined' ? __dirname : '.'
const d1Dir = `${dir}/../../../apps/collector/.wrangler/state/v3/d1/miniflare-D1DatabaseObject`

let dbUrl = ''
try {
  // @ts-ignore — CJS 런타임
  const fs = require('fs')
  const files = fs.readdirSync(d1Dir).filter((f: string) => f.endsWith('.sqlite'))
  if (files.length > 0) dbUrl = `${d1Dir}/${files[0]}`
} catch {
  // pnpm dev:collector를 한 번 실행해야 .wrangler 디렉토리가 생성됨
}

export default defineConfig({
  schema: './src/schema/index.ts',
  out: './migrations',
  dialect: 'sqlite',
  dbCredentials: {
    url: dbUrl,
  },
})
