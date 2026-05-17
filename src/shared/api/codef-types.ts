import { z } from 'zod/v4'

export const CodefResultSchema = z.object({
  code: z.string(),
  message: z.string(),
})

export const CodefAccountResponseSchema = z.object({
  result: CodefResultSchema,
  data: z.object({
    connectedId: z.string().optional(),
    successList: z.array(z.record(z.string(), z.unknown())).optional(),
    errorList: z.array(z.record(z.string(), z.unknown())).optional(),
  }),
})

export type CodefAccountResponse = z.infer<typeof CodefAccountResponseSchema>

export const CODEF_SUCCESS = 'CF-00000'

export function isCodefSuccess(result: { code: string }): boolean {
  return result.code === CODEF_SUCCESS
}

export const BankAccountSchema = z.object({
  resAccount: z.string(),
  resAccountDisplay: z.string().optional(),
  resAccountBalance: z.string(),
  resAccountDeposit: z.string().optional(),
  resAccountNickName: z.string().optional(),
  resAccountName: z.string().optional(),
  resAccountCurrency: z.string().optional(),
})

export type BankAccount = z.infer<typeof BankAccountSchema>

export const BankAccountListResponseSchema = z.object({
  result: CodefResultSchema,
  data: z.union([
    z.array(BankAccountSchema),
    z.object({
      resAccountList: z.array(BankAccountSchema).optional(),
    }),
  ]),
})

export const BankTransactionSchema = z.object({
  resAccountTrDate: z.string(),
  resAccountTrTime: z.string().optional(),
  resAccountOut: z.string(),
  resAccountIn: z.string(),
  resAccountDesc1: z.string().optional(),
  resAccountDesc2: z.string().optional(),
  resAccountDesc3: z.string().optional(),
  resAccountDesc4: z.string().optional(),
  resAfterTranBalance: z.string().optional(),
})

export type BankTransaction = z.infer<typeof BankTransactionSchema>

export const BankTransactionListResponseSchema = z.object({
  result: CodefResultSchema,
  data: z.union([
    z.array(BankTransactionSchema),
    z.object({
      resTrHistoryList: z.array(BankTransactionSchema).optional(),
    }),
  ]),
})

export const CardApprovalSchema = z.object({
  resUsedDate: z.string(),
  resUsedTime: z.string().optional(),
  resUsedAmount: z.string(),
  resMemberStoreName: z.string().optional(),
  resCardName: z.string().optional(),
  resInstallmentCount: z.string().optional(),
  resCardNo: z.string().optional(),
})

export type CardApproval = z.infer<typeof CardApprovalSchema>

export const CardApprovalListResponseSchema = z.object({
  result: CodefResultSchema,
  data: z.union([
    z.array(CardApprovalSchema),
    z.object({
      resApprovalList: z.array(CardApprovalSchema).optional(),
    }),
  ]),
})
