import { PrismaClient } from '@prisma/client';
import { PRODUCTS } from '../lib/catalog';

const prisma = new PrismaClient();

const nigerianProducts = PRODUCTS.filter((p) => p.id >= 9);

function toEnum(value: string): string {
  return value.toUpperCase();
}

async function main() {
  console.log(`Seeding ${nigerianProducts.length} Nigerian catalogue products...`);

  for (const p of nigerianProducts) {
    const data: any = {
      name: p.name,
      description: p.desc,
      category: toEnum(p.category) as any,
      price: p.price,
      // Approximate cost of goods (58% of retail) so gross profit is meaningful;
      // replace with your real supplier cost per piece at any time.
      costPrice: Math.round(p.price * 0.58),
      oldPrice: p.oldPrice,
      badge: p.badge,
      imageUrl: p.image,
      rating: p.rating,
      reviewCount: p.reviews,
      soldCount: p.orders,
      inStock: true,
      featured: p.id <= 12,
      flashDeal: p.id <= 10,
      culturalOrigin: p.culturalOrigin ?? null,
      occasion: p.occasion ? (toEnum(p.occasion) as any) : null,
      fabricNote: p.fabricNote ?? null,
      careNote: p.careNote ?? null,
      customTailoring: p.customTailoring ?? false,
      sizeSystem: p.sizeSystem ? (toEnum(p.sizeSystem) as any) : 'UK',
    };

    await prisma.product.upsert({
      where: { id: String(p.id) },
      update: data,
      create: {
        id: String(p.id),
        ...data,
      },
    });

    console.log(`  ✓ upserted #${p.id} ${p.name} [${p.category}]`);
  }

  const byCategory = nigerianProducts.reduce<Record<string, number>>((acc, p) => {
    acc[p.category] = (acc[p.category] || 0) + 1;
    return acc;
  }, {});

  console.log('Seed complete.');
  console.log('Products by category:', byCategory);
  console.log(`Total Nigerian products seeded: ${nigerianProducts.length}`);
}

main()
  .catch((e) => {
    console.error('Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
