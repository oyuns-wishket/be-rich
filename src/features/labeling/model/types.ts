import { FlowTypeSchema } from './ai-label-types'
import type { z } from 'zod'

export type FlowType = z.infer<typeof FlowTypeSchema>

export const FLOW_LABELS: Record<FlowType, string> = {
  'fixed-expense': '고정비',
  'variable-expense': '변동비',
  'irregular-expense': '비정기지출',
  'regular-income': '정기수입',
  'irregular-income': '비정기수입',
}

export type TransactionLabel = {
  flow: FlowType
  category: string
  tags: string[]
  confidence: number
  source: 'ai' | 'user' | 'mixed'
}

export type CategoryConfig = {
  id: string
  label: string
  icon?: string
  isDefault: boolean
}

export const DEFAULT_CATEGORIES: CategoryConfig[] = [
  { id: 'food', label: '식비', icon: '🍚', isDefault: true },
  { id: 'cafe', label: '카페', icon: '☕', isDefault: true },
  { id: 'transport', label: '교통', icon: '🚇', isDefault: true },
  { id: 'housing', label: '주거', icon: '🏠', isDefault: true },
  { id: 'telecom', label: '통신', icon: '📱', isDefault: true },
  { id: 'subscription', label: '구독', icon: '📺', isDefault: true },
  { id: 'medical', label: '의료', icon: '🏥', isDefault: true },
  { id: 'shopping', label: '쇼핑', icon: '🛍️', isDefault: true },
  { id: 'culture', label: '문화/여가', icon: '🎬', isDefault: true },
  { id: 'education', label: '교육', icon: '📚', isDefault: true },
  { id: 'insurance', label: '보험', icon: '🛡️', isDefault: true },
  { id: 'salary', label: '급여', icon: '💰', isDefault: true },
  { id: 'side-income', label: '부수입', icon: '💵', isDefault: true },
  { id: 'investment', label: '투자', icon: '📈', isDefault: true },
  { id: 'other', label: '기타', icon: '📋', isDefault: true },
]
