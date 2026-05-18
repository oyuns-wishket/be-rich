type FlowValue = 'fixed-expense' | 'variable-expense' | 'irregular-expense' | 'regular-income' | 'irregular-income'

type TransactionInput = {
  id: string
  storeName?: string
  description?: string
  amount: number
}

type MockAILabel = {
  id: string
  flow: FlowValue
  category: string
  tags: string[]
  confidence: number
}

const STORE_MAP: Record<string, { category: string; flow: FlowValue; tags: string[] }> = {
  '스타벅스': { category: 'cafe', flow: 'variable-expense', tags: ['카페'] },
  '이디야': { category: 'cafe', flow: 'variable-expense', tags: ['카페'] },
  '투썸': { category: 'cafe', flow: 'variable-expense', tags: ['카페'] },
  '맥도날드': { category: 'food', flow: 'variable-expense', tags: ['패스트푸드'] },
  '버거킹': { category: 'food', flow: 'variable-expense', tags: ['패스트푸드'] },
  'CU': { category: 'food', flow: 'variable-expense', tags: ['편의점'] },
  'GS25': { category: 'food', flow: 'variable-expense', tags: ['편의점'] },
  '세븐일레븐': { category: 'food', flow: 'variable-expense', tags: ['편의점'] },
  '쿠팡': { category: 'shopping', flow: 'variable-expense', tags: ['온라인쇼핑'] },
  '네이버': { category: 'shopping', flow: 'variable-expense', tags: ['온라인쇼핑'] },
  '다이소': { category: 'shopping', flow: 'variable-expense', tags: ['생활용품'] },
  '올리브영': { category: 'shopping', flow: 'variable-expense', tags: ['뷰티'] },
  '넷플릭스': { category: 'subscription', flow: 'fixed-expense', tags: ['구독'] },
  '유튜브': { category: 'subscription', flow: 'fixed-expense', tags: ['구독'] },
  '멜론': { category: 'subscription', flow: 'fixed-expense', tags: ['구독'] },
  '카카오': { category: 'transport', flow: 'variable-expense', tags: ['택시'] },
  '택시': { category: 'transport', flow: 'variable-expense', tags: ['택시'] },
  'CGV': { category: 'culture', flow: 'variable-expense', tags: ['영화'] },
  '메가박스': { category: 'culture', flow: 'variable-expense', tags: ['영화'] },
  '약국': { category: 'medical', flow: 'variable-expense', tags: ['약국'] },
  '병원': { category: 'medical', flow: 'variable-expense', tags: ['병원'] },
}

const DESC_MAP: Record<string, { category: string; flow: FlowValue; tags: string[] }> = {
  '급여': { category: 'salary', flow: 'regular-income', tags: ['급여'] },
  '월세': { category: 'housing', flow: 'fixed-expense', tags: ['월세'] },
  '관리비': { category: 'housing', flow: 'fixed-expense', tags: ['관리비'] },
  '전기': { category: 'housing', flow: 'fixed-expense', tags: ['전기요금'] },
  '수도': { category: 'housing', flow: 'fixed-expense', tags: ['수도요금'] },
  '가스': { category: 'housing', flow: 'fixed-expense', tags: ['가스요금'] },
  '통신': { category: 'telecom', flow: 'fixed-expense', tags: ['통신비'] },
  'SK텔레콤': { category: 'telecom', flow: 'fixed-expense', tags: ['통신비'] },
  '국민연금': { category: 'insurance', flow: 'fixed-expense', tags: ['국민연금'] },
  '건강보험': { category: 'insurance', flow: 'fixed-expense', tags: ['건강보험'] },
  '적금': { category: 'investment', flow: 'fixed-expense', tags: ['적금'] },
  'ATM': { category: 'other', flow: 'variable-expense', tags: ['현금인출'] },
  '이자': { category: 'side-income', flow: 'irregular-income', tags: ['이자'] },
  '환급': { category: 'side-income', flow: 'irregular-income', tags: ['환급'] },
}

function classifyTransaction(tx: TransactionInput): MockAILabel {
  if (tx.storeName) {
    for (const [keyword, mapping] of Object.entries(STORE_MAP)) {
      if (tx.storeName.includes(keyword)) {
        return { id: tx.id, ...mapping, confidence: 0.92 }
      }
    }
  }

  if (tx.description) {
    for (const [keyword, mapping] of Object.entries(DESC_MAP)) {
      if (tx.description.includes(keyword)) {
        return { id: tx.id, ...mapping, confidence: 0.95 }
      }
    }
  }

  return {
    id: tx.id,
    flow: tx.amount > 0 ? 'irregular-income' : 'variable-expense',
    category: 'other',
    tags: [],
    confidence: 0.55,
  }
}

export function generateMockAILabels(transactions: TransactionInput[]): { labels: MockAILabel[] } {
  return {
    labels: transactions.map(classifyTransaction),
  }
}
