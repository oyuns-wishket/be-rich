import { getEnv } from '@/shared/config/env'

const CODEF_BASE_URL = 'https://development.codef.io'
const CODEF_TOKEN_URL = 'https://oauth.codef.io/oauth/token'

let cachedToken: { token: string; expiresAt: number } | null = null

async function getAccessToken(): Promise<string> {
  if (cachedToken && Date.now() < cachedToken.expiresAt) {
    return cachedToken.token
  }

  const env = getEnv()
  const credentials = Buffer.from(
    `${env.CODEF_CLIENT_ID}:${env.CODEF_CLIENT_SECRET}`
  ).toString('base64')

  const response = await fetch(CODEF_TOKEN_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      Authorization: `Basic ${credentials}`,
    },
    body: 'grant_type=client_credentials&scope=read',
  })

  if (!response.ok) {
    throw new Error(`Codef token request failed: ${response.status}`)
  }

  const data = await response.json()
  cachedToken = {
    token: data.access_token,
    expiresAt: Date.now() + data.expires_in * 1000 - 60000,
  }
  return cachedToken.token
}

export async function codefRequest<T>(
  path: string,
  body: Record<string, unknown>
): Promise<T> {
  const token = await getAccessToken()

  const response = await fetch(`${CODEF_BASE_URL}${path}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(body),
  })

  if (!response.ok) {
    throw new Error(`Codef API error: ${response.status}`)
  }

  const result = await response.json()
  return result.data as T
}
