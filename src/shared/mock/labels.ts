import { getMockBankTransactions } from './bank'
import { getMockCardApprovals } from './card'

type FlowValue = 'fixed-expense' | 'variable-expense' | 'irregular-expense' | 'regular-income' | 'irregular-income'

type TransactionLabelData = {
  flow: FlowValue
  category: string
  tags: string[]
  confidence: number
  source: 'ai' | 'user' | 'mixed'
}

type CategoryToFlow = Record<string, FlowValue>

const CATEGORY_FLOW_MAP: CategoryToFlow = {
  salary: 'regular-income',
  housing: 'fixed-expense',
  telecom: 'fixed-expense',
  subscription: 'fixed-expense',
  insurance: 'fixed-expense',
  food: 'variable-expense',
  cafe: 'variable-expense',
  transport: 'variable-expense',
  shopping: 'variable-expense',
  medical: 'variable-expense',
  culture: 'variable-expense',
  other: 'variable-expense',
  investment: 'irregular-expense',
}

function bankDescToCategory(desc: string): { category: string; tags: string[]; flow: FlowValue } {
  if (desc.includes('급여')) return { category: 'salary', tags: ['급여'], flow: 'regular-income' }
  if (desc.includes('월세')) return { category: 'housing', tags: ['월세'], flow: 'fixed-expense' }
  if (desc.includes('관리비')) return { category: 'housing', tags: ['관리비'], flow: 'fixed-expense' }
  if (desc.includes('전기')) return { category: 'housing', tags: ['전기요금'], flow: 'fixed-expense' }
  if (desc.includes('수도')) return { category: 'housing', tags: ['수도요금'], flow: 'fixed-expense' }
  if (desc.includes('가스')) return { category: 'housing', tags: ['가스요금'], flow: 'fixed-expense' }
  if (desc.includes('통신') || desc.includes('SK텔레콤')) return { category: 'telecom', tags: ['통신비'], flow: 'fixed-expense' }
  if (desc.includes('국민연금')) return { category: 'insurance', tags: ['국민연금'], flow: 'fixed-expense' }
  if (desc.includes('건강보험')) return { category: 'insurance', tags: ['건강보험'], flow: 'fixed-expense' }
  if (desc.includes('적금')) return { category: 'investment', tags: ['적금'], flow: 'fixed-expense' }
  if (desc.includes('ATM')) return { category: 'other', tags: ['현금인출'], flow: 'variable-expense' }
  if (desc.includes('이자')) return { category: 'side-income', tags: ['이자'], flow: 'irregular-income' }
  if (desc.includes('환급')) return { category: 'side-income', tags: ['환급'], flow: 'irregular-income' }
  return { category: 'other', tags: [], flow: 'variable-expense' }
}

export function generateMockLabels(): Record<string, TransactionLabelData> {
  const labels: Record<string, TransactionLabelData> = {}

  const bankTxs = getMockBankTransactions()
  for (const tx of bankTxs) {
    const id = tx._id as string
    const desc = tx.resAccountDesc1 as string
    const mapping = bankDescToCategory(desc)
    labels[id] = {
      flow: mapping.flow,
      category: mapping.category,
      tags: mapping.tags,
      confidence: 0.95,
      source: 'ai',
    }
  }

  const cardApprovals = getMockCardApprovals()
  for (const ap of cardApprovals) {
    const id = ap._id as string
    const category = ap._category as string
    const store = ap.resMemberStoreName as string
    const flow = CATEGORY_FLOW_MAP[category] ?? 'variable-expense'
    labels[id] = {
      flow,
      category,
      tags: [store],
      confidence: 0.92,
      source: 'ai',
    }
  }

  return labels
}
