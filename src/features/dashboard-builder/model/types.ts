export type WidgetWidth = 'quarter' | 'third' | 'half' | 'two-thirds' | 'full'

export type WidgetType =
  | 'hero'
  | 'domain-summary'
  | 'flow-donut'
  | 'category-bar'
  | 'cashflow-line'
  | 'score'
  | 'grass'
  | 'daily-report'
  | 'ai-chat'
  | 'transactions'
  | 'review-queue'
  | 'savings-progress'

export type WidgetConfig = {
  id: string
  type: WidgetType
  width: WidgetWidth
  filters?: {
    period?: 'this-month' | 'last-month' | '3-months' | '6-months' | 'custom'
    categories?: string[]
    flows?: string[]
    tags?: string[]
  }
}
