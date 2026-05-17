export type CardSummary = {
  organization: string
  organizationName: string
  cardName: string
  cardNo: string
}

export type CardTransaction = {
  id: string
  date: string
  time: string
  storeName: string
  amount: number
  cardName: string
  installment: string
  organization: string
  organizationName: string
  domain: 'card'
}
