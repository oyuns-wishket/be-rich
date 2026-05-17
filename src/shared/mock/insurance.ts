export function getMockInsuranceContracts() {
  return [
    {
      resContractNo: 'INS-2023-001',
      resProductName: '삼성화재 실손의료보험',
      resContractStatus: '정상',
      resPaidAmount: '1440000',
      resRefundAmount: '850000',
      resMonthlyPremium: '48000',
      resContractDate: '20230301',
      resExpiryDate: '20530301',
    },
    {
      resContractNo: 'INS-2022-002',
      resProductName: '한화생명 무배당 종신보험',
      resContractStatus: '정상',
      resPaidAmount: '3600000',
      resRefundAmount: '2100000',
      resMonthlyPremium: '75000',
      resContractDate: '20220601',
      resExpiryDate: '20720601',
    },
  ]
}
