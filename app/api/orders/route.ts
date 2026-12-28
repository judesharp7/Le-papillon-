import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { generateOrderRef } from '@/lib/utils'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { items, customerName, customerEmail, customerPhone, address } = body

    if (!items?.length || !customerName || !customerEmail) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    const total = items.reduce(
      (sum: number, item: any) => sum + item.price * item.quantity,
      0
    )

    // Generate unique LP-XXXX-XXXX reference
    const referenceNumber = generateOrderRef()

    const order = await prisma.order.create({
      data: {
        referenceNumber,
        customerName,
        customerEmail,
        customerPhone: customerPhone || '',
        total,
        status: 'PENDING',
        items: {
          create: items.map((item: any) => ({
            productId: item.productId,
            quantity: item.quantity,
            price: item.price,
            size: item.size,
            color: item.color,
          })),
        },
      },
      include: { items: true },
    })

    return NextResponse.json({ order, referenceNumber }, { status: 201 })
  } catch (error) {
    console.error('[POST /api/orders]', error)
    return NextResponse.json({ error: 'Failed to create order' }, { status: 500 })
  }
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const ref = searchParams.get('ref')
  const email = searchParams.get('email')

  if (!ref && !email) {
    return NextResponse.json({ error: 'Reference or email required' }, { status: 400 })
  }

  try {
    const order = await prisma.order.findFirst({
      where: ref ? { referenceNumber: ref } : { customerEmail: email! },
      include: { items: { include: { product: true } } },
      orderBy: { createdAt: 'desc' },
    })

    if (!order) return NextResponse.json({ error: 'Order not found' }, { status: 404 })
    return NextResponse.json(order)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch order' }, { status: 500 })
  }
}
