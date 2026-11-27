import { PrismaClient, Role, OrderStatus, PaymentStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding for Automated E-Commerce Platform...');

  // 1. Seed Roles and Users
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@ecommerce.local';
  const adminPassword = process.env.ADMIN_PASSWORD || 'AdminPassword123!';
  const adminName = process.env.ADMIN_NAME || 'Platform Administrator';

  const customerEmail = process.env.CUSTOMER_EMAIL || 'customer@ecommerce.local';
  const customerPassword = process.env.CUSTOMER_PASSWORD || 'Customer123!';
  const customerName = process.env.CUSTOMER_NAME || 'Jane Doe';

  const adminHashedPassword = await bcrypt.hash(adminPassword, 10);
  const customerHashedPassword = await bcrypt.hash(customerPassword, 10);

  const adminUser = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {
      name: adminName,
      password: adminHashedPassword,
      role: Role.ADMIN,
    },
    create: {
      email: adminEmail,
      name: adminName,
      password: adminHashedPassword,
      role: Role.ADMIN,
      phone: '+1 800-555-0199',
      address: '100 DevOps Way, Cloud Valley, CA 94016',
    },
  });

  const customerUser = await prisma.user.upsert({
    where: { email: customerEmail },
    update: {
      name: customerName,
      password: customerHashedPassword,
      role: Role.CUSTOMER,
    },
    create: {
      email: customerEmail,
      name: customerName,
      password: customerHashedPassword,
      role: Role.CUSTOMER,
      phone: '+1 555-0144-889',
      address: '742 Evergreen Terrace, Springfield, OR 97477',
    },
  });

  console.log(`✅ Admin user seeded: ${adminUser.email}`);
  console.log(`✅ Customer user seeded: ${customerUser.email}`);

  // 2. Seed Categories
  const categoriesData = [
    {
      name: 'Electronics & Gadgets',
      slug: 'electronics',
      description: 'Cutting-edge consumer electronics, noise-canceling headphones, and computing hardware.',
      image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80',
    },
    {
      name: 'Modern Apparel',
      slug: 'apparel',
      description: 'Minimalist, comfortable, and sustainable everyday clothing and footwear.',
      image: 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=800&auto=format&fit=crop&q=80',
    },
    {
      name: 'Home & Workspace',
      slug: 'home-workspace',
      description: 'Ergonomic furniture, ambient lighting, and designer aesthetic accessories.',
      image: 'https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?w=800&auto=format&fit=crop&q=80',
    },
    {
      name: 'Audio & Acoustics',
      slug: 'audio',
      description: 'Studio-grade speakers, wireless earphones, and audiophile gear.',
      image: 'https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=800&auto=format&fit=crop&q=80',
    },
    {
      name: 'Fitness & Travel',
      slug: 'fitness-travel',
      description: 'Smart watches, durable bags, and performance workout essentials.',
      image: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=800&auto=format&fit=crop&q=80',
    },
  ];

  const categoriesMap: Record<string, string> = {};

  for (const cat of categoriesData) {
    const category = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: cat,
      create: cat,
    });
    categoriesMap[cat.slug] = category.id;
  }

  console.log(`✅ Seeded ${Object.keys(categoriesMap).length} categories`);

  // 3. Seed Realistic Products
  const productsData = [
    {
      name: 'AcousticPro Wireless ANC Headphones',
      slug: 'acousticpro-wireless-headphones',
      description: 'Engineered for audio purists. Features hybrid active noise cancellation, custom 40mm beryllium drivers, 38-hour battery life, and plush memory-foam earcups with high-res wireless audio codec support.',
      price: 299.99,
      stock: 45,
      sku: 'AUDIO-ANC-001',
      imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80',
      isFeatured: true,
      categoryId: categoriesMap['audio'],
    },
    {
      name: 'Minimalist Mechanical Keyboard 75%',
      slug: 'minimalist-mechanical-keyboard',
      description: 'Anodized aluminum frame with hot-swappable tactile switches, gasket-mounted dampening, programmable QMK/VIA support, and south-facing RGB backlighting for engineers and designers.',
      price: 189.50,
      stock: 30,
      sku: 'ELEC-KEY-002',
      imageUrl: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800&auto=format&fit=crop&q=80',
      isFeatured: true,
      categoryId: categoriesMap['electronics'],
    },
    {
      name: 'Ultra-Wide 34-Inch Curved Monitor',
      slug: 'ultrawide-34-curved-monitor',
      description: '144Hz refresh rate, 3440x1440 WQHD resolution, 98% DCI-P3 color gamut, and 90W USB-C single cable power delivery. The ultimate productivity display for developers.',
      price: 649.00,
      stock: 18,
      sku: 'ELEC-MON-003',
      imageUrl: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=800&auto=format&fit=crop&q=80',
      isFeatured: true,
      categoryId: categoriesMap['electronics'],
    },
    {
      name: 'Solid Walnut Ergonomic Desk Shelf',
      slug: 'solid-walnut-desk-shelf',
      description: 'Handcrafted American walnut dual-monitor riser with integrated aluminum cork trays, cable management cutouts, and reinforced steel risers.',
      price: 139.00,
      stock: 55,
      sku: 'HOME-DSK-004',
      imageUrl: 'https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?w=800&auto=format&fit=crop&q=80',
      isFeatured: false,
      categoryId: categoriesMap['home-workspace'],
    },
    {
      name: 'Architectural LED Light Bar & Desk Lamp',
      slug: 'architectural-led-desk-lamp',
      description: 'Glare-free asymmetric optical design, wireless desktop rotary control dial, adjustable color temperature (2700K - 6500K), and auto-dimming ambient light sensor.',
      price: 89.99,
      stock: 75,
      sku: 'HOME-LMP-005',
      imageUrl: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=800&auto=format&fit=crop&q=80',
      isFeatured: false,
      categoryId: categoriesMap['home-workspace'],
    },
    {
      name: 'Merino Wool Minimalist Hoodie',
      slug: 'merino-wool-minimalist-hoodie',
      description: 'Naturally breathable, odor-resistant, thermo-regulating 100% fine New Zealand merino wool. Crafted with reinforced flatlock stitching for urban commutes.',
      price: 125.00,
      stock: 60,
      sku: 'APP-HOOD-006',
      imageUrl: 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=800&auto=format&fit=crop&q=80',
      isFeatured: true,
      categoryId: categoriesMap['apparel'],
    },
    {
      name: 'Waterproof Tech Commuter Backpack 24L',
      slug: 'waterproof-tech-commuter-backpack',
      description: 'Weatherproof Cordura ballistic nylon exterior, dedicated padded 16-inch laptop compartment, magnetic Fidlock quick-release buckles, and expandable water bottle pocket.',
      price: 145.00,
      stock: 40,
      sku: 'FIT-BAG-007',
      imageUrl: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&auto=format&fit=crop&q=80',
      isFeatured: true,
      categoryId: categoriesMap['fitness-travel'],
    },
    {
      name: 'Titanium Smart Fitness & Health Tracker',
      slug: 'titanium-smart-health-tracker',
      description: 'Aerospace-grade titanium casing, sapphire crystal glass, continuous optical heart-rate & HRV sensor, SpO2 blood oxygen monitor, and 10-day battery life.',
      price: 249.95,
      stock: 22,
      sku: 'FIT-TRK-008',
      imageUrl: 'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=800&auto=format&fit=crop&q=80',
      isFeatured: true,
      categoryId: categoriesMap['fitness-travel'],
    },
    {
      name: 'Studio Bluetooth Bookshelf Speakers (Pair)',
      slug: 'studio-bluetooth-bookshelf-speakers',
      description: '5-inch carbon fiber woofer drivers with silk dome tweeters, built-in 120W Class-D amplification, optical, RCA and aptX HD Bluetooth inputs.',
      price: 320.00,
      stock: 14,
      sku: 'AUDIO-SPK-009',
      imageUrl: 'https://images.unsplash.com/photo-1545454675-3531b543be5d?w=800&auto=format&fit=crop&q=80',
      isFeatured: false,
      categoryId: categoriesMap['audio'],
    },
    {
      name: 'Ceramic Pour-Over Specialty Coffee Set',
      slug: 'ceramic-pour-over-coffee-set',
      description: 'Matte ceramic dripper, borosilicate heat-resistant glass carafe, precision gooseneck spout design for steady flow rate and rich morning extractions.',
      price: 68.00,
      stock: 80,
      sku: 'HOME-COF-010',
      imageUrl: 'https://images.unsplash.com/photo-1517256064527-09c73fc73e38?w=800&auto=format&fit=crop&q=80',
      isFeatured: false,
      categoryId: categoriesMap['home-workspace'],
    },
    {
      name: 'Organic Heavyweight Cotton Crewneck',
      slug: 'organic-heavyweight-cotton-crewneck',
      description: '450 GSM French Terry brushed interior, pre-shrunk vintage wash, ribbed cuffs and collar. Relaxed modern silhouette designed to last for years.',
      price: 78.00,
      stock: 95,
      sku: 'APP-CRW-011',
      imageUrl: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=800&auto=format&fit=crop&q=80',
      isFeatured: false,
      categoryId: categoriesMap['apparel'],
    },
    {
      name: 'Noise-Isolating True Wireless Earbuds',
      slug: 'noise-isolating-wireless-earbuds',
      description: 'IPX7 waterproof rating, spatial audio support, compact wireless Qi charging case, triple mic array with cVc 8.0 noise suppression for pristine calls.',
      price: 159.00,
      stock: 50,
      sku: 'AUDIO-BUD-012',
      imageUrl: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=800&auto=format&fit=crop&q=80',
      isFeatured: false,
      categoryId: categoriesMap['audio'],
    },
  ];

  const createdProducts = [];
  for (const prod of productsData) {
    const product = await prisma.product.upsert({
      where: { sku: prod.sku },
      update: prod,
      create: prod,
    });
    createdProducts.push(product);
  }

  console.log(`✅ Seeded ${createdProducts.length} products`);

  // 4. Seed a Sample Order for the Customer to have initial order history
  const sampleOrderNumber = 'ORD-2026-9842';
  const existingOrder = await prisma.order.findUnique({
    where: { orderNumber: sampleOrderNumber },
  });

  if (!existingOrder && createdProducts.length >= 2) {
    const item1 = createdProducts[0];
    const item2 = createdProducts[6];
    const totalAmount = item1.price * 1 + item2.price * 1;

    const sampleOrder = await prisma.order.create({
      data: {
        orderNumber: sampleOrderNumber,
        userId: customerUser.id,
        status: OrderStatus.DELIVERED,
        totalAmount: Number(totalAmount.toFixed(2)),
        shippingAddress: customerUser.address || '742 Evergreen Terrace, Springfield, OR 97477',
        contactPhone: customerUser.phone,
        notes: 'Please leave package by the front door.',
        items: {
          create: [
            {
              productId: item1.id,
              quantity: 1,
              unitPrice: item1.price,
              subtotal: item1.price,
            },
            {
              productId: item2.id,
              quantity: 1,
              unitPrice: item2.price,
              subtotal: item2.price,
            },
          ],
        },
        payment: {
          create: {
            amount: Number(totalAmount.toFixed(2)),
            status: PaymentStatus.COMPLETED,
            provider: 'SIMULATED_GATEWAY',
            paymentMethod: 'CREDIT_CARD_SIMULATION',
            transactionId: `TXN-${Date.now()}-SIM`,
          },
        },
      },
    });

    console.log(`✅ Seeded sample delivered order: ${sampleOrder.orderNumber}`);
  }

  console.log('🎉 Database seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
