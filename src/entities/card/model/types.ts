export interface CardTransaction {
  cardName: string
  storeName: string
  amount: number
  currency: string
  transactionDate: string
  approvalNumber: string
  cardType: 'credit' | 'debit'
}

export interface CardSummary {
  cardName: string
  cardNumber: string
  cardCompany: string
  billedAmount: number
  transactions: CardTransaction[]
}
