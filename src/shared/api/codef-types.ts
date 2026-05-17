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
