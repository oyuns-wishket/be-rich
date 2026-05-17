// Mock card data for NEXT_PUBLIC_USE_MOCK=true
// Codef API response format for 신한카드 (0306)

const MOCK_ORG = '0306'
const CARD_NAME = '신한 Deep Dream'

function getMonthDates(): { current: string; m1: string; m2: string } {
  const now = new Date()
  const y = now.getFullYear()
  const m = now.getMonth()
  const fmt = (d: Date) => {
    const yy = d.getFullYear()
    const mm = String(d.getMonth() + 1).padStart(2, '0')
    return `${yy}${mm}`
  }
  return {
    current: fmt(new Date(y, m)),
    m1: fmt(new Date(y, m - 1)),
    m2: fmt(new Date(y, m - 2)),
  }
}

export type CardCategory =
  | 'subscription'
  | 'food'
  | 'cafe'
  | 'transport'
  | 'shopping'
  | 'medical'
  | 'culture'
  | 'other'

type PatternEntry = {
  day: string
  time: string
  storeName: string
  amount: number
  category: CardCategory
  installment?: string
}

export const MONTHLY_PATTERN: PatternEntry[] = [
  // 구독 3건
  { day: '01', time: '000100', storeName: '넷플릭스', amount: 17000, category: 'subscription', installment: '0' },
  { day: '01', time: '000200', storeName: '유튜브 프리미엄', amount: 14900, category: 'subscription', installment: '0' },
  { day: '01', time: '000300', storeName: '스포티파이', amount: 10900, category: 'subscription', installment: '0' },

  // 식비 20건
  { day: '02', time: '120000', storeName: '김밥천국', amount: 6500, category: 'food', installment: '0' },
  { day: '03', time: '123000', storeName: '맥도날드', amount: 9800, category: 'food', installment: '0' },
  { day: '04', time: '083000', storeName: '이삭토스트', amount: 4200, category: 'food', installment: '0' },
  { day: '05', time: '120000', storeName: '한솥도시락', amount: 5800, category: 'food', installment: '0' },
  { day: '06', time: '183000', storeName: '교촌치킨', amount: 19800, category: 'food', installment: '0' },
  { day: '07', time: '124500', storeName: '서브웨이', amount: 7500, category: 'food', installment: '0' },
  { day: '08', time: '190000', storeName: '피자헛', amount: 25000, category: 'food', installment: '0' },
  { day: '09', time: '120000', storeName: '맘스터치', amount: 8200, category: 'food', installment: '0' },
  { day: '10', time: '083000', storeName: '본죽', amount: 6800, category: 'food', installment: '0' },
  { day: '11', time: '143000', storeName: '편의점 CU', amount: 4500, category: 'food', installment: '0' },
  { day: '12', time: '120000', storeName: 'BBQ치킨', amount: 21000, category: 'food', installment: '0' },
  { day: '13', time: '190000', storeName: '족발야시장', amount: 24000, category: 'food', installment: '0' },
  { day: '14', time: '124500', storeName: '김밥천국', amount: 6500, category: 'food', installment: '0' },
  { day: '15', time: '120000', storeName: '굽네치킨', amount: 18000, category: 'food', installment: '0' },
  { day: '16', time: '083000', storeName: '이삭토스트', amount: 4200, category: 'food', installment: '0' },
  { day: '18', time: '123000', storeName: 'GS25', amount: 5200, category: 'food', installment: '0' },
  { day: '19', time: '190000', storeName: '맥도날드', amount: 10500, category: 'food', installment: '0' },
  { day: '21', time: '120000', storeName: '한솥도시락', amount: 5800, category: 'food', installment: '0' },
  { day: '23', time: '183000', storeName: '서브웨이', amount: 7800, category: 'food', installment: '0' },
  { day: '26', time: '190000', storeName: '맘스터치', amount: 8500, category: 'food', installment: '0' },

  // 카페 10건
  { day: '02', time: '090000', storeName: '스타벅스', amount: 6500, category: 'cafe', installment: '0' },
  { day: '04', time: '100000', storeName: '투썸플레이스', amount: 7000, category: 'cafe', installment: '0' },
  { day: '07', time: '090000', storeName: '메가커피', amount: 4500, category: 'cafe', installment: '0' },
  { day: '09', time: '143000', storeName: '컴포즈커피', amount: 4500, category: 'cafe', installment: '0' },
  { day: '11', time: '090000', storeName: '스타벅스', amount: 6000, category: 'cafe', installment: '0' },
  { day: '14', time: '100000', storeName: '투썸플레이스', amount: 6500, category: 'cafe', installment: '0' },
  { day: '17', time: '090000', storeName: '메가커피', amount: 4500, category: 'cafe', installment: '0' },
  { day: '20', time: '143000', storeName: '컴포즈커피', amount: 4500, category: 'cafe', installment: '0' },
  { day: '24', time: '090000', storeName: '스타벅스', amount: 6500, category: 'cafe', installment: '0' },
  { day: '27', time: '100000', storeName: '투썸플레이스', amount: 7000, category: 'cafe', installment: '0' },

  // 교통 15건 (서울교통공사 12 + 카카오택시 3)
  { day: '02', time: '080000', storeName: '서울교통공사', amount: 1400, category: 'transport', installment: '0' },
  { day: '03', time: '080000', storeName: '서울교통공사', amount: 1400, category: 'transport', installment: '0' },
  { day: '04', time: '080000', storeName: '서울교통공사', amount: 1400, category: 'transport', installment: '0' },
  { day: '05', time: '080000', storeName: '서울교통공사', amount: 1400, category: 'transport', installment: '0' },
  { day: '07', time: '080000', storeName: '서울교통공사', amount: 1400, category: 'transport', installment: '0' },
  { day: '08', time: '080000', storeName: '서울교통공사', amount: 1400, category: 'transport', installment: '0' },
  { day: '10', time: '215000', storeName: '카카오택시', amount: 12500, category: 'transport', installment: '0' },
  { day: '11', time: '080000', storeName: '서울교통공사', amount: 1400, category: 'transport', installment: '0' },
  { day: '12', time: '080000', storeName: '서울교통공사', amount: 1400, category: 'transport', installment: '0' },
  { day: '14', time: '080000', storeName: '서울교통공사', amount: 1400, category: 'transport', installment: '0' },
  { day: '17', time: '080000', storeName: '서울교통공사', amount: 1400, category: 'transport', installment: '0' },
  { day: '18', time: '225000', storeName: '카카오택시', amount: 9500, category: 'transport', installment: '0' },
  { day: '19', time: '080000', storeName: '서울교통공사', amount: 1400, category: 'transport', installment: '0' },
  { day: '24', time: '215000', storeName: '카카오택시', amount: 15000, category: 'transport', installment: '0' },
  { day: '25', time: '080000', storeName: '서울교통공사', amount: 1400, category: 'transport', installment: '0' },

  // 쇼핑 8건
  { day: '03', time: '210000', storeName: '쿠팡', amount: 35000, category: 'shopping', installment: '0' },
  { day: '06', time: '150000', storeName: '올리브영', amount: 28000, category: 'shopping', installment: '0' },
  { day: '09', time: '143000', storeName: '무신사스토어', amount: 55000, category: 'shopping', installment: '3' },
  { day: '13', time: '160000', storeName: '다이소', amount: 15000, category: 'shopping', installment: '0' },
  { day: '16', time: '213000', storeName: '네이버쇼핑', amount: 42000, category: 'shopping', installment: '0' },
  { day: '20', time: '200000', storeName: '쿠팡', amount: 27000, category: 'shopping', installment: '0' },
  { day: '23', time: '153000', storeName: '올리브영', amount: 18000, category: 'shopping', installment: '0' },
  { day: '27', time: '210000', storeName: '쿠팡', amount: 48000, category: 'shopping', installment: '0' },

  // 의료 2건
  { day: '08', time: '110000', storeName: '온누리의원', amount: 15000, category: 'medical', installment: '0' },
  { day: '08', time: '115000', storeName: '그린약국', amount: 8500, category: 'medical', installment: '0' },

  // 문화 5건
  { day: '05', time: '190000', storeName: 'CGV', amount: 15000, category: 'culture', installment: '0' },
  { day: '12', time: '143000', storeName: '교보문고', amount: 18000, category: 'culture', installment: '0' },
  { day: '15', time: '000100', storeName: '멜론', amount: 10900, category: 'culture', installment: '0' },
  { day: '19', time: '190000', storeName: 'CGV', amount: 22000, category: 'culture', installment: '0' },
  { day: '26', time: '143000', storeName: '교보문고', amount: 22000, category: 'culture', installment: '0' },

  // 기타 7건
  { day: '04', time: '110000', storeName: '크린토피아', amount: 12000, category: 'other', installment: '0' },
  { day: '07', time: '223000', storeName: '편의점 GS25', amount: 3500, category: 'other', installment: '0' },
  { day: '11', time: '173000', storeName: '강남주차장', amount: 6000, category: 'other', installment: '0' },
  { day: '14', time: '110000', storeName: '코인워시', amount: 5000, category: 'other', installment: '0' },
  { day: '18', time: '223000', storeName: '편의점 CU', amount: 4200, category: 'other', installment: '0' },
  { day: '22', time: '110000', storeName: '크린토피아', amount: 12000, category: 'other', installment: '0' },
  { day: '28', time: '173000', storeName: '강남주차장', amount: 8000, category: 'other', installment: '0' },
]

export type CardApprovalRecord = {
  resUsedDate: string
  resUsedTime: string
  resMemberStoreName: string
  resUsedAmount: string
  resCardName: string
  resInstallmentCount: string
  _id: string
  _category: CardCategory
}

export function cardTxId(date: string, time: string, amount: string | number): string {
  return `card-${MOCK_ORG}-${date}-${time}-${amount}`
}

export function getMockCardApprovals(): CardApprovalRecord[] {
  const { current, m1, m2 } = getMonthDates()
  const months = [current, m1, m2]
  const result: CardApprovalRecord[] = []

  for (const monthPrefix of months) {
    for (const entry of MONTHLY_PATTERN) {
      const date = `${monthPrefix}${entry.day}`
      const time = entry.time
      const amount = entry.amount
      const id = cardTxId(date, time, amount)

      result.push({
        resUsedDate: date,
        resUsedTime: time,
        resMemberStoreName: entry.storeName,
        resUsedAmount: String(amount),
        resCardName: CARD_NAME,
        resInstallmentCount: entry.installment ?? '0',
        _id: id,
        _category: entry.category,
      })
    }
  }

  return result
}
