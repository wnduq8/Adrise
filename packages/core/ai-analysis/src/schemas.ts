// packages/core/ai-analysis/src/schemas.ts
import { z } from 'zod'

export const dailyReportSchema = z.object({
  summary: z.string(),
  overallVerdict: z.enum(['good', 'warning', 'critical']),
  kpiAnalysis: z.array(z.object({
    metric: z.string(),
    value: z.number(),
    change: z.number(),
    interpretation: z.string(),
  })),
  topPerformers: z.array(z.object({
    campaignName: z.string(),
    highlight: z.string(),
  })),
  actionItems: z.array(z.object({
    priority: z.enum(['high', 'medium', 'low']),
    action: z.string(),
    reason: z.string(),
  })),
})
export type DailyReport = z.infer<typeof dailyReportSchema>

export const creativeAnalysisSchema = z.object({
  summary: z.string(),
  performanceScore: z.number(),
  videoRetention: z.object({
    hookStrength: z.enum(['strong', 'moderate', 'weak']),
    dropOffPoint: z.string(),
    completionInsight: z.string(),
  }).optional(),
  lifecycle: z.object({
    phase: z.enum(['growth', 'peak', 'decline', 'fatigue']),
    recommendation: z.string(),
  }),
  actionItems: z.array(z.object({
    action: z.string(),
    reason: z.string(),
  })),
})
export type CreativeAnalysis = z.infer<typeof creativeAnalysisSchema>

/** Analysis type enum */
export const analysisTypeSchema = z.enum(['daily_report', 'weekly_report', 'creative_analysis'])
export type AnalysisType = z.infer<typeof analysisTypeSchema>
