import type { FlowType, TransactionLabel } from './types'

type V1TagCategory = 'food' | 'transport' | 'subscription' | 'income' | 'shopping' | 'insurance'
type V1TagEntry = { category: V1TagCategory; label: string }

const CATEGORY_MAP: Record<V1TagCategory, { flow: FlowType; category: string }> = {
  food: { flow: 'variable-expense', category: 'food' },
  transport: { flow: 'variable-expense', category: 'transport' },
  subscription: { flow: 'fixed-expense', category: 'subscription' },
  income: { flow: 'regular-income', category: 'salary' },
  shopping: { flow: 'variable-expense', category: 'shopping' },
  insurance: { flow: 'fixed-expense', category: 'insurance' },
}

export function migrateTagToLabel(tag: V1TagEntry): TransactionLabel {
  const mapping = CATEGORY_MAP[tag.category]
  return {
    flow: mapping.flow,
    category: mapping.category,
    tags: [tag.label],
    confidence: 0,
    source: 'user',
  }
}

export function migrateAllTags(
  tags: Record<string, V1TagEntry>,
): Record<string, TransactionLabel> {
  const labels: Record<string, TransactionLabel> = {}
  for (const [id, tag] of Object.entries(tags)) {
    labels[id] = migrateTagToLabel(tag)
  }
  return labels
}
