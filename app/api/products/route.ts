import { NextRequest, NextResponse } from 'next/server'
import { Category, Occasion, Prisma, SizeSystem } from '@prisma/client'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { isAdminRequest } from '@/lib/authorization'

const productSchema = z.object({
  name: z.string().trim().min(1).max(200),
  description: z.string().trim().min(1).max(4000),
  category: z.nativeEnum(Category),
  price: z.number().positive().max(100_000_000),
  costPrice: z.number().nonnegative().max(100_000_000).optional().nullable(),
  oldPrice: z.number().positive().max(100_000_000).optional().nullable(),
  badge: z.string().trim().max(80).optional().nullable(),
  imageUrl: z.string().trim().min(1).max(1000),
  modelUrl: z.string().trim().max(1000).optional().nullable(),
  rating: z.number().min(0).max(5).optional(),
  reviewCount: z.number().int().min(0).optional(),
  soldCount: z.number().int().min(0).optional(),
  inStock: z.boolean().optional(),
  featured: z.boolean().optional(),
  flashDeal: z.boolean().optional(),
  culturalOrigin: z.string().trim().max(120).optional().nullable(),
  occasion: z.nativeEnum(Occasion).optional().nullable(),
  fabricNote: z.string().trim().max(1000).optional().nullable(),
  careNote: z.string().trim().max(1000).optional().nullable(),
  customTailoring: z.boolean().optional(),
  sizeSystem: z.nativeEnum(SizeSystem).optional(),
})

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const category = searchParams.get('category')
    const search = searchParams.get('search')
    const sort = searchParams.get('sort') || 'createdAt'
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get('limit') || '20') || 20))
    const page = Math.max(1, parseInt(searchParams.get('page') || '1') || 1)

    const where: any = { inStock: true }
    if (category && category !== 'all' && category.toUpperCase() in Category) {
      where.category = category.toUpperCase()
    }
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ]
    }

    const orderBy: any =
      sort === 'price' ? { price: 'asc' } :
      sort === 'rating' ? { rating: 'desc' } :
      sort === 'orders' ? { soldCount: 'desc' } :
      { createdAt: 'desc' }

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        include: { variants: true },
        orderBy,
        take: limit,
        skip: (page - 1) * limit,
      }),
      prisma.product.count({ where }),
    ])

    return NextResponse.json({
      products,
      total,
      page,
      pages: Math.ceil(total / limit),
    })
  } catch (error) {
    console.error('[GET /api/products]', error)
    return NextResponse.json({ error: 'Failed to fetch products' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  if (!(await isAdminRequest())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const body = await req.json()
    const parsed = productSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid product details' }, { status: 400 })
    }
    const product = await prisma.product.create({
      data: parsed.data as Prisma.ProductUncheckedCreateInput,
    })
    return NextResponse.json(product, { status: 201 })
  } catch (error) {
    console.error('[POST /api/products]', error)
    return NextResponse.json({ error: 'Failed to create product' }, { status: 500 })
  }
}
