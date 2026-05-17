import { z } from 'zod/v4'

const envSchema = z.object({
  CODEF_CLIENT_ID: z.string().min(1),
  CODEF_CLIENT_SECRET: z.string().min(1),
  CODEF_PUBLIC_KEY: z.string().min(1),
})

export function getEnv() {
  return envSchema.parse({
    CODEF_CLIENT_ID: process.env.CODEF_CLIENT_ID,
    CODEF_CLIENT_SECRET: process.env.CODEF_CLIENT_SECRET,
    CODEF_PUBLIC_KEY: process.env.CODEF_PUBLIC_KEY,
  })
}
