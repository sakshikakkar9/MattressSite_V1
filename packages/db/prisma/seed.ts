import { PrismaClient } from '@prisma/client';
import * as crypto from 'crypto';

const prisma = new PrismaClient();

function hashPassword(password: string): string {
  const salt = 'mattress_salt';
  return crypto.pbkdf2Sync(password, salt, 1000, 64, 'sha512').toString('hex');
}

async function main() {
  console.log('Seeding database...');

  // Clean existing data
  await prisma.review.deleteMany({});
  await prisma.orderItem.deleteMany({});
  await prisma.order.deleteMany({});
  await prisma.productImage.deleteMany({});
  await prisma.product.deleteMany({});
  await prisma.category.deleteMany({});
  await prisma.user.deleteMany({});

  // Seed Users
  const adminPasswordHash = hashPassword('admin123');
  const customerPasswordHash = hashPassword('customer123');

  const admin = await prisma.user.create({
    data: {
      name: 'Admin User',
      email: 'admin@mattress.com',
      passwordHash: adminPasswordHash,
      role: 'admin',
    },
  });

  const customer = await prisma.user.create({
    data: {
      name: 'John Doe',
      email: 'john@example.com',
      passwordHash: customerPasswordHash,
      role: 'customer',
    },
  });

  console.log('Users seeded successfully');

  // Seed Categories
  const categoriesData = [
    { name: 'Memory Foam', slug: 'memory-foam', description: 'Contouring support and pressure relief', imageUrl: '/images/cat-memory-foam.jpg', sortOrder: 1 },
    { name: 'Hybrid', slug: 'hybrid', description: 'The perfect blend of pocket springs and premium foam', imageUrl: '/images/cat-hybrid.jpg', sortOrder: 2 },
    { name: 'Orthopedic', slug: 'orthopedic', description: 'Doctor-recommended back support and spine alignment', imageUrl: '/images/cat-orthopedic.jpg', sortOrder: 3 },
    { name: 'Latex', slug: 'latex', description: 'Eco-friendly, naturally cooling, and bouncy latex comfort', imageUrl: '/images/cat-latex.jpg', sortOrder: 4 },
    { name: 'Pillows', slug: 'pillows', description: 'Ergonomic neck support pillows for deep sleep', imageUrl: '/images/cat-pillows.jpg', sortOrder: 5 },
  ];

  const categories: Record<string, any> = {};
  for (const cat of categoriesData) {
    categories[cat.slug] = await prisma.category.create({ data: cat });
  }

  console.log('Categories seeded successfully');

  // Seed Products
  const productsData = [
    {
      name: 'Emma Premium Memory Foam Mattress',
      slug: 'emma-premium-memory-foam',
      categoryId: categories['memory-foam'].id,
      description: 'Experience deep, restful sleep with our flagship premium memory foam mattress. It conforms perfectly to your body shape, relieving pressure points and ensuring zero motion transfer.',
      firmnessLevel: 'Medium Soft',
      material: 'Memory Foam',
      sizeOptions: [
        { size: 'Single', price: 14999 },
        { size: 'Queen', price: 24999 },
        { size: 'King', price: 29999 }
      ],
      basePrice: 14999,
      discountPrice: 12999,
      stock: 50,
      warrantyYears: 10,
      trialNights: 100,
      images: [
        { url: '/images/prod-emma-premium-1.jpg', altText: 'Emma Premium Memory Foam Mattress main view', sortOrder: 1 },
        { url: '/images/prod-emma-premium-2.jpg', altText: 'Memory Foam layering structure details', sortOrder: 2 }
      ]
    },
    {
      name: 'Ultimate Pocket Spring Hybrid Mattress',
      slug: 'ultimate-pocket-spring-hybrid',
      categoryId: categories['hybrid'].id,
      description: 'Combines thousands of pocket springs with body-adapting foam to provide unmatched comfort, high responsiveness, and incredible breathability.',
      firmnessLevel: 'Medium Firm',
      material: 'Hybrid',
      sizeOptions: [
        { size: 'Single', price: 18999 },
        { size: 'Queen', price: 29999 },
        { size: 'King', price: 34999 }
      ],
      basePrice: 18999,
      discountPrice: 16999,
      stock: 30,
      warrantyYears: 12,
      trialNights: 100,
      images: [
        { url: '/images/prod-hybrid-1.jpg', altText: 'Ultimate Pocket Spring Hybrid Mattress style', sortOrder: 1 }
      ]
    },
    {
      name: 'SpineAlign Orthopedic Back Support Mattress',
      slug: 'spinealign-orthopedic-back-support',
      categoryId: categories['orthopedic'].id,
      description: 'Specially engineered for therapeutic back support. Realigns your posture and completely eliminates neck, shoulder, and back aches.',
      firmnessLevel: 'Firm',
      material: 'Orthopedic Foam',
      sizeOptions: [
        { size: 'Single', price: 12999 },
        { size: 'Queen', price: 21999 },
        { size: 'King', price: 26999 }
      ],
      basePrice: 12999,
      discountPrice: null,
      stock: 45,
      warrantyYears: 10,
      trialNights: 100,
      images: [
        { url: '/images/prod-ortho-1.jpg', altText: 'SpineAlign Orthopedic Back Support Mattress', sortOrder: 1 }
      ]
    },
    {
      name: 'Pure Eco Latex Cooling Mattress',
      slug: 'pure-eco-latex-cooling',
      categoryId: categories['latex'].id,
      description: 'Our most eco-friendly mattress. Sourced from 100% organic latex, it provides a natural hypoallergenic cool sleep surface with incredible bounce.',
      firmnessLevel: 'Medium',
      material: 'Organic Latex',
      sizeOptions: [
        { size: 'Single', price: 21999 },
        { size: 'Queen', price: 35999 },
        { size: 'King', price: 42999 }
      ],
      basePrice: 21999,
      discountPrice: 19999,
      stock: 20,
      warrantyYears: 15,
      trialNights: 100,
      images: [
        { url: '/images/prod-latex-1.jpg', altText: 'Pure Eco Latex Cooling Mattress style', sortOrder: 1 }
      ]
    },
    {
      name: 'Emma Cloud Contour Ergonomic Pillow',
      slug: 'emma-cloud-contour-ergonomic-pillow',
      categoryId: categories['pillows'].id,
      description: 'The ultimate sleep companion. Premium memory foam custom-shapes to your head and neck to prevent stiffness, giving you the feeling of sleeping on a cloud.',
      firmnessLevel: 'Plush',
      material: 'Contouring Memory Foam',
      sizeOptions: [
        { size: 'Standard', price: 2999 }
      ],
      basePrice: 2999,
      discountPrice: 2499,
      stock: 120,
      warrantyYears: 2,
      trialNights: 30,
      images: [
        { url: '/images/prod-pillow-1.jpg', altText: 'Emma Cloud Contour Ergonomic Pillow', sortOrder: 1 }
      ]
    }
  ];

  for (const p of productsData) {
    const { images, ...productFields } = p;
    const createdProduct = await prisma.product.create({
      data: {
        ...productFields,
        sizeOptions: productFields.sizeOptions as any,
      }
    });

    for (const img of images) {
      await prisma.productImage.create({
        data: {
          ...img,
          productId: createdProduct.id
        }
      });
    }
  }

  console.log('Products and images seeded successfully');

  // Seed initial reviews
  const products = await prisma.product.findMany();
  for (const p of products) {
    await prisma.review.create({
      data: {
        productId: p.id,
        userId: customer.id,
        rating: 5,
        comment: `Absolutely loved this product! Highly recommend. Extremely comfortable.`,
        approved: true,
      }
    });
  }

  console.log('Reviews seeded successfully!');
  console.log('Seeding finished!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
