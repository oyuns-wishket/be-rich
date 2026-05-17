export interface AccountTransaction {
  transactionDate: string
  description: string
  depositAmount: number
  withdrawalAmount: number
  balance: number
  memo: string
}

export interface BankAccount {
  bankName: string
  accountNumber: string
  accountType: string
  balance: number
  availableBalance: number
  transactions: AccountTransaction[]
}
