import { NextRequest, NextResponse } from 'next/server'
import { Prisma } from '@prisma/client'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { generateOrderRef } from '@/lib/utils'
import { getAuthenticatedUser, isAdminRequest } from '@/lib/authorization'

const orderSchema = z.object({
  items: z.array(z.object({
    productId: z.string().trim().min(1).max(64),
    quantity: z.number().int().min(1).max(50),
    size: z.string().trim().max(32).optional(),
    color: z.string().trim().max(64).optional(),
  })).min(1).max(50),
  customerName: z.string().trim().min(1).max(160),
  customerEmail: z.string().trim().email().max(160),
  customerPhone: z.string().trim().max(32).optional(),
})

export async function POST(req: NextRequest) {
  let body: unknown
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 })
  }

  const parsed = orderSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid order details' }, { status: 400 })
  }

  const { items, customerName, customerEmail, customerPhone } = parsed.data
  const uniqueIds = Array.from(new Set(items.map((item) => item.productId)))

  try {
    // Prices are always derived from the database; client-supplied prices are ignored.
    const products = await prisma.product.findMany({
      where: { id: { in: uniqueIds }, inStock: true },
      select: { id: true, price: true },
    })
    if (products.length !== uniqueIds.length) {
      return NextResponse.json({ error: 'One or more items are unavailable' }, { status: 400 })
    }

    const priceById = new Map(products.map((p) => [p.id, p.price]))
    const orderItems = items.map((item) => ({
      productId: item.productId,
      quantity: item.quantity,
      price: priceById.get(item.productId)!,
      size: item.size,
      color: item.color,
    }))
    const total = orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0)
    const user = await getAuthenticatedUser()

    // Retry on the unlikely event of a reference-number collision.
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const referenceNumber = generateOrderRef()
        const order = await prisma.order.create({
          data: {
            referenceNumber,
            customerName,
            customerEmail: customerEmail.toLowerCase(),
            customerPhone: customerPhone || '',
            total,
            status: 'PENDING',
            ...(user ? { userId: user.id } : {}),
            items: { create: orderItems },
          },
          include: { items: true },
        })
        return NextResponse.json({ order, referenceNumber }, { status: 201 })
      } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') continue
        throw error
      }
    }
    return NextResponse.json({ error: 'Could not allocate order reference' }, { status: 503 })
  } catch (error) {
    console.error('[POST /api/orders]', error)
    return NextResponse.json({ error: 'Failed to create order' }, { status: 500 })
  }
}

export async function GET(req: NextRequest) {
  const [admin, user] = await Promise.all([isAdminRequest(), getAuthenticatedUser()])
  if (!admin && !user) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
  }

  const { searchParams } = new URL(req.url)
  const ref = searchParams.get('ref')?.trim()
  const email = searchParams.get('email')?.trim().toLowerCase()

  if (admin) {
    if (!ref && !email) {
      return NextResponse.json({ error: 'Reference or email required' }, { status: 400 })
    }
  } else if (!ref) {
    return NextResponse.json({ error: 'Order reference required' }, { status: 400 })
  }

  try {
    const where = admin
      ? (ref ? { referenceNumber: ref } : { customerEmail: email! })
      : {
          referenceNumber: ref!,
          OR: [{ userId: user!.id }, { customerEmail: user!.email }],
        }

    const order = await prisma.order.findFirst({
      where,
      include: { items: { include: { product: true } } },
      orderBy: { createdAt: 'desc' },
    })

    if (!order) return NextResponse.json({ error: 'Order not found' }, { status: 404 })
    return NextResponse.json(order)
  } catch (error) {
    console.error('[GET /api/orders]', error)
    return NextResponse.json({ error: 'Failed to fetch order' }, { status: 500 })
  }
}
