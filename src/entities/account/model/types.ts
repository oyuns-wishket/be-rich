export type BankAccount = {
  organization: string
  organizationName: string
  account: string
  accountDisplay: string
  balance: number
  nickname: string
}

export type AccountTransaction = {
  id: string
  date: string
  time: string
  description: string
  amount: number
  balance: number
  organization: string
  organizationName: string
  domain: 'bank'
}
