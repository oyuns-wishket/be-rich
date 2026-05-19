import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'

const SESSION_COOKIE = 'be-rich-session'
const SESSION_VALUE = 'authenticated'

async function hashPin(pin: string): Promise<string> {
  const encoded = new TextEncoder().encode(pin)
  const buffer = await crypto.subtle.digest('SHA-256', encoded)
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

export async function POST(request: Request) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  const { pin, pinHash } = body as { pin?: unknown; pinHash?: unknown }

  if (typeof pin !== 'string' || typeof pinHash !== 'string' || !pin || !pinHash) {
    return NextResponse.json({ error: 'Missing pin or pinHash' }, { status: 400 })
  }

  const incoming = await hashPin(pin)

  if (incoming !== pinHash) {
    return NextResponse.json({ error: 'Invalid PIN' }, { status: 401 })
  }

  const cookieStore = await cookies()
  cookieStore.set(SESSION_COOKIE, SESSION_VALUE, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
  })

  return NextResponse.json({ ok: true }, { status: 200 })
}

export async function DELETE() {
  const cookieStore = await cookies()
  cookieStore.delete(SESSION_COOKIE)
  return NextResponse.json({ ok: true }, { status: 200 })
}
