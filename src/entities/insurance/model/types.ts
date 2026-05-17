export type InsuranceContractSummary = {
  organization: string
  organizationName: string
  contractNo: string
  productName: string
  status: string
  paidAmount: number
  refundAmount: number
  monthlyPremium: number
  contractDate: string
  expiryDate: string
  domain: 'insurance'
}
