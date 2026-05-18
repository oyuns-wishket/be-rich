import { z } from 'zod'

export const FlowTypeSchema = z.enum([
  'fixed-expense',
  'variable-expense',
  'irregular-expense',
  'regular-income',
  'irregular-income',
])

const TransactionInputSchema = z.object({
  id: z.string().max(128),
  date: z.string().max(20),
  storeName: z.string().max(200).optional(),
  description: z.string().max(500).optional(),
  amount: z.number(),
  organization: z.string().max(100),
})

const UserCorrectionInputSchema = z.object({
  storeName: z.string().max(200),
  userCategory: z.string().max(100),
  userTags: z.array(z.string().max(50)).max(5).optional(),
})

export const AILabelRequestSchema = z.object({
  transactions: z.array(TransactionInputSchema).min(1).max(100),
  categories: z.array(z.string().max(100)).max(50),
  userCorrections: z.array(UserCorrectionInputSchema).max(500).default([]),
})

const AILabelItemSchema = z.object({
  id: z.string().max(128),
  flow: FlowTypeSchema,
  category: z.string().max(100),
  tags: z.array(z.string().max(50)).max(10),
  confidence: z.number().min(0).max(1),
})

export const AILabelResponseSchema = z.object({
  labels: z.array(AILabelItemSchema),
})

export type AILabelRequest = z.infer<typeof AILabelRequestSchema>
export type AILabelResponse = z.infer<typeof AILabelResponseSchema>
export type AILabelItem = z.infer<typeof AILabelItemSchema>
export type TransactionInput = z.infer<typeof TransactionInputSchema>
