import { NextResponse } from 'next/server'

// MVP: in-memory storage. Replace with DB in production.
const subscriptions = new Map<string, PushSubscription>()

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { subscription, action } = body

    if (action === 'subscribe') {
      subscriptions.set(subscription.endpoint, subscription)
      return NextResponse.json({ success: true })
    }

    if (action === 'unsubscribe') {
      subscriptions.delete(subscription.endpoint)
      return NextResponse.json({ success: true })
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

export async function GET() {
  return NextResponse.json({ count: subscriptions.size })
}
