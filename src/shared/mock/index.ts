export { getMockBankAccounts, getMockBankTransactions } from './bank'
export { getMockCardApprovals } from './card'
export { getMockSecuritiesAccounts } from './securities'
export { getMockInsuranceContracts } from './insurance'
export { generateMockLabels } from './labels'
export { generateMockAILabels } from './ai-labels'

export function isMockMode(): boolean {
  return process.env.NEXT_PUBLIC_USE_MOCK === 'true'
}
