// packages/core/ai-analysis/src/index.ts
export { callClaude } from './client'
export type { ClaudeResponse } from './client'
export { dailyReportSchema, creativeAnalysisSchema, analysisTypeSchema } from './schemas'
export type { DailyReport, CreativeAnalysis, AnalysisType } from './schemas'
export { DAILY_REPORT_SYSTEM, buildDailyReportPrompt } from './prompts/daily-report'
export { WEEKLY_REPORT_SYSTEM, buildWeeklyReportPrompt } from './prompts/weekly-report'
export { CREATIVE_ANALYSIS_SYSTEM, buildCreativeAnalysisPrompt } from './prompts/creative-analysis'
