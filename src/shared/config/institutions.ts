export type BusinessType = 'BK' | 'CD' | 'ST' | 'IS'

export type Institution = {
  code: string
  name: string
  businessType: BusinessType
  loginType: '0' | '1'
}

export const BANKS: Institution[] = [
  { code: '0004', name: 'KB국민은행', businessType: 'BK', loginType: '1' },
  { code: '0088', name: '신한은행', businessType: 'BK', loginType: '1' },
  { code: '0081', name: '하나은행', businessType: 'BK', loginType: '1' },
  { code: '0020', name: '우리은행', businessType: 'BK', loginType: '1' },
  { code: '0011', name: 'NH농협은행', businessType: 'BK', loginType: '1' },
  { code: '0003', name: 'IBK기업은행', businessType: 'BK', loginType: '1' },
  { code: '0090', name: '카카오뱅크', businessType: 'BK', loginType: '1' },
  { code: '0089', name: '케이뱅크', businessType: 'BK', loginType: '1' },
  { code: '0092', name: '토스뱅크', businessType: 'BK', loginType: '1' },
]

export const CARDS: Institution[] = [
  { code: '0302', name: 'KB국민카드', businessType: 'CD', loginType: '1' },
  { code: '0305', name: '신한카드', businessType: 'CD', loginType: '1' },
  { code: '0303', name: '하나카드', businessType: 'CD', loginType: '1' },
  { code: '0304', name: '삼성카드', businessType: 'CD', loginType: '1' },
  { code: '0306', name: '현대카드', businessType: 'CD', loginType: '1' },
  { code: '0309', name: '우리카드', businessType: 'CD', loginType: '1' },
  { code: '0307', name: '롯데카드', businessType: 'CD', loginType: '1' },
  { code: '0311', name: 'NH농협카드', businessType: 'CD', loginType: '1' },
]

export const SECURITIES: Institution[] = [
  { code: '0240', name: '삼성증권', businessType: 'ST', loginType: '1' },
  { code: '0243', name: 'KB증권', businessType: 'ST', loginType: '1' },
  { code: '0247', name: 'NH투자증권', businessType: 'ST', loginType: '1' },
  { code: '0238', name: '미래에셋증권', businessType: 'ST', loginType: '1' },
  { code: '0244', name: '한국투자증권', businessType: 'ST', loginType: '1' },
  { code: '0261', name: '키움증권', businessType: 'ST', loginType: '1' },
]

export const INSURANCES: Institution[] = [
  { code: '0060', name: '삼성생명', businessType: 'IS', loginType: '1' },
  { code: '0061', name: '한화생명', businessType: 'IS', loginType: '1' },
  { code: '0062', name: '교보생명', businessType: 'IS', loginType: '1' },
  { code: '0063', name: 'DB손해보험', businessType: 'IS', loginType: '1' },
  { code: '0064', name: '현대해상', businessType: 'IS', loginType: '1' },
  { code: '0065', name: 'KB손해보험', businessType: 'IS', loginType: '1' },
]

export const ALL_INSTITUTIONS = [...BANKS, ...CARDS, ...SECURITIES, ...INSURANCES]

export function getInstitution(code: string): Institution | undefined {
  return ALL_INSTITUTIONS.find((i) => i.code === code)
}
