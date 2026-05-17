export interface SecurityHolding {
  stockName: string
  stockCode: string
  quantity: number
  purchasePrice: number
  currentPrice: number
  profitLoss: number
  profitLossRate: number
}

export interface SecuritiesAccount {
  brokerName: string
  accountNumber: string
  totalEvaluation: number
  totalPurchase: number
  totalProfitLoss: number
  holdings: SecurityHolding[]
}
