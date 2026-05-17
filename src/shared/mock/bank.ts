// Mock bank data for NEXT_PUBLIC_USE_MOCK=true
// Codef API response format for 국민은행 (0004)

const MOCK_ORG = '0004'
const ACCOUNT_NUMBER = '123-456-789012'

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

type BankAccountRecord = {
  resAccount: string
  resAccountDisplay: string
  resAccountBalance: string
  resAccountNickName: string
  resAccountName: string
}

type BankTransactionRecord = {
  resAccountTrDate: string
  resAccountTrTime: string
  resAccountDesc1: string
  resAccountDesc2: string
  resAccountOut: string
  resAccountIn: string
  resAfterTranBalance: string
  _id: string
}

export function getMockBankAccounts(): BankAccountRecord[] {
  return [
    {
      resAccount: '123-456-789012',
      resAccountDisplay: '123-456-789012',
      resAccountBalance: '3000000',
      resAccountNickName: '급여통장',
      resAccountName: '국민은행 급여통장',
    },
    {
      resAccount: '987-654-321098',
      resAccountDisplay: '987-654-321098',
      resAccountBalance: '8500000',
      resAccountNickName: '저축통장',
      resAccountName: '국민은행 저축통장',
    },
  ]
}

type MonthlyEntry = {
  day: string
  time: string
  desc1: string
  desc2: string
  out: number
  in: number
}

const MONTHLY_PATTERN: MonthlyEntry[] = [
  { day: '01', time: '090000', desc1: '급여', desc2: '(주)회사', out: 0, in: 3000000 },
  { day: '05', time: '120000', desc1: '월세', desc2: '이체', out: 500000, in: 0 },
  { day: '05', time: '130000', desc1: '관리비', desc2: '관리비납부', out: 120000, in: 0 },
  { day: '10', time: '100000', desc1: '전기요금', desc2: '한국전력', out: 45000, in: 0 },
  { day: '12', time: '141500', desc1: 'ATM 출금', desc2: 'ATM', out: 200000, in: 0 },
  { day: '15', time: '110000', desc1: '수도요금', desc2: '상수도사업소', out: 28000, in: 0 },
  { day: '17', time: '183000', desc1: 'ATM 출금', desc2: 'ATM', out: 100000, in: 0 },
  { day: '20', time: '090000', desc1: '가스요금', desc2: '한국가스공사', out: 35000, in: 0 },
  { day: '20', time: '091500', desc1: '통신비 SK텔레콤', desc2: 'SK텔레콤', out: 59000, in: 0 },
  { day: '22', time: '100000', desc1: '국민연금', desc2: '국민연금공단', out: 203400, in: 0 },
  { day: '22', time: '100500', desc1: '건강보험', desc2: '국민건강보험공단', out: 125800, in: 0 },
  { day: '25', time: '090000', desc1: '적금 이체', desc2: '적금', out: 500000, in: 0 },
  { day: '25', time: '150000', desc1: 'ATM 출금', desc2: 'ATM', out: 300000, in: 0 },
  { day: '28', time: '000000', desc1: '이자 입금', desc2: '이자', out: 0, in: 1200 },
  { day: '28', time: '120000', desc1: '체크카드 환급', desc2: '체크카드', out: 0, in: 15000 },
]

export function getMockBankTransactions(): BankTransactionRecord[] {
  const { current, m1, m2 } = getMonthDates()
  const months = [current, m1, m2]
  const result: BankTransactionRecord[] = []

  for (const monthPrefix of months) {
    let runningBalance = 3000000

    for (const entry of MONTHLY_PATTERN) {
      const date = `${monthPrefix}${entry.day}`
      const time = entry.time
      const outAmt = entry.out
      const inAmt = entry.in
      const amount = inAmt > 0 ? inAmt : -outAmt

      runningBalance += inAmt - outAmt

      const id = `bank-${MOCK_ORG}-${ACCOUNT_NUMBER}-${date}-${time}-${amount}`

      result.push({
        resAccountTrDate: date,
        resAccountTrTime: time,
        resAccountDesc1: entry.desc1,
        resAccountDesc2: entry.desc2,
        resAccountOut: outAmt > 0 ? String(outAmt) : '0',
        resAccountIn: inAmt > 0 ? String(inAmt) : '0',
        resAfterTranBalance: String(Math.max(0, runningBalance)),
        _id: id,
      })
    }
  }

  return result
}
