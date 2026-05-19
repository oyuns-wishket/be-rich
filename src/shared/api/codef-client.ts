import 'server-only'
import crypto from 'crypto'
import { codefConfig } from '@/shared/config/codef'

let cachedToken: { accessToken: string; expiresAt: number } | null = null

export async function getAccessToken(): Promise<string> {
  if (cachedToken && Date.now() < cachedToken.expiresAt) {
    return cachedToken.accessToken
  }

  const { clientId, clientSecret, oauthUrl } = codefConfig
  const auth = Buffer.from(`${clientId}:${clientSecret}`).toString('base64')

  const res = await fetch(`${oauthUrl}/oauth/token`, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${auth}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: 'grant_type=client_credentials&scope=read',
  })

  if (!res.ok) {
    throw new Error(`Codef OAuth failed: ${res.status}`)
  }

  const data = await res.json()
  cachedToken = {
    accessToken: data.access_token,
    expiresAt: Date.now() + (data.expires_in - 60) * 1000,
  }

  return cachedToken.accessToken
}

export function encryptRSA(data: string): string {
  const { publicKey } = codefConfig
  const key = `-----BEGIN PUBLIC KEY-----\n${publicKey}\n-----END PUBLIC KEY-----`
  const encrypted = crypto.publicEncrypt(
    { key, padding: crypto.constants.RSA_PKCS1_PADDING },
    Buffer.from(data)
  )
  return encrypted.toString('base64')
}

export async function codefRequest<T>(path: string, body: Record<string, unknown>): Promise<T> {
  const token = await getAccessToken()
  const { apiUrl } = codefConfig

  const res = await fetch(`${apiUrl}${path}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  })

  if (res.status === 401) {
    cachedToken = null
    const retryToken = await getAccessToken()
    const retry = await fetch(`${apiUrl}${path}`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${retryToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    })
    return decodeResponse<T>(retry)
  }

  return decodeResponse<T>(res)
}

async function decodeResponse<T>(res: Response): Promise<T> {
  const text = await res.text()
  const decoded = decodeURIComponent(text)
  return JSON.parse(decoded) as T
}
