import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// ─── Helpers ─────────────────────────────────────────────────────────────────

function futureDate(daysFromNow: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  return d.toISOString().split('T')[0];
}

function pastDate(daysAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString().split('T')[0];
}

// ─── Main ─────────────────────────────────────────────────────────────────────

async function main() {
  console.log('🌱 Seeding demo data...');

  // ── Platform config ────────────────────────────────────────────────────────
  await prisma.platformConfig.createMany({
    skipDuplicates: true,
    data: [
      { key: 'commission_default', value: '15', description: 'Default commission %' },
      { key: 'commission_decoration', value: '15', description: 'Decoration commission %' },
      { key: 'commission_catering', value: '12', description: 'Catering commission %' },
      { key: 'commission_cake', value: '15', description: 'Cake commission %' },
      { key: 'commission_dj_entertainment', value: '15', description: 'DJ commission %' },
      { key: 'commission_venue', value: '10', description: 'Venue commission %' },
      { key: 'commission_photography', value: '15', description: 'Photography commission %' },
      { key: 'commission_videography', value: '15', description: 'Videography commission %' },
      { key: 'commission_flowers', value: '15', description: 'Flowers commission %' },
      { key: 'commission_invitations', value: '20', description: 'Invitations commission %' },
      { key: 'commission_kids_entertainment', value: '15', description: 'Kids entertainment commission %' },
      { key: 'vendor_response_timeout_minutes', value: '120', description: 'Vendor response timeout' },
      { key: 'max_strikes_before_suspend', value: '3', description: 'Strikes before vendor suspension' },
    ],
  });

  // ── Admin ──────────────────────────────────────────────────────────────────
  const adminUser = await prisma.user.upsert({
    where: { phone: '+966500000000' },
    update: {},
    create: { phone: '+966500000000', role: 'ADMIN', status: 'ACTIVE', language: 'ar' },
  });

  // ── Customers ─────────────────────────────────────────────────────────────
  const customer1 = await prisma.user.upsert({
    where: { phone: '+966501111111' },
    update: {},
    create: { phone: '+966501111111', role: 'CUSTOMER', status: 'ACTIVE', language: 'ar' },
  });

  const customer2 = await prisma.user.upsert({
    where: { phone: '+966502222222' },
    update: {},
    create: { phone: '+966502222222', role: 'CUSTOMER', status: 'ACTIVE', language: 'en' },
  });

  const customer3 = await prisma.user.upsert({
    where: { phone: '+966503333333' },
    update: {},
    create: { phone: '+966503333333', role: 'CUSTOMER', status: 'ACTIVE', language: 'ar' },
  });

  await prisma.customerProfile.upsert({
    where: { userId: customer1.id },
    update: {},
    create: { userId: customer1.id, fullName: 'Nora Al-Rashidi', email: 'nora@demo.test' },
  });
  await prisma.customerProfile.upsert({
    where: { userId: customer2.id },
    update: {},
    create: { userId: customer2.id, fullName: 'Sarah Mitchell', email: 'sarah@demo.test' },
  });
  await prisma.customerProfile.upsert({
    where: { userId: customer3.id },
    update: {},
    create: { userId: customer3.id, fullName: 'Fatima Al-Otaibi', email: 'fatima@demo.test' },
  });

  // ── Vendor users ──────────────────────────────────────────────────────────
  const vendorUsers = await Promise.all([
    // Decoration
    prisma.user.upsert({ where: { phone: '+966511111111' }, update: {}, create: { phone: '+966511111111', role: 'VENDOR', status: 'ACTIVE', language: 'ar' } }),
    prisma.user.upsert({ where: { phone: '+966511111112' }, update: {}, create: { phone: '+966511111112', role: 'VENDOR', status: 'ACTIVE', language: 'ar' } }),
    // Catering
    prisma.user.upsert({ where: { phone: '+966511222221' }, update: {}, create: { phone: '+966511222221', role: 'VENDOR', status: 'ACTIVE', language: 'ar' } }),
    prisma.user.upsert({ where: { phone: '+966511222222' }, update: {}, create: { phone: '+966511222222', role: 'VENDOR', status: 'ACTIVE', language: 'ar' } }),
    // Cake
    prisma.user.upsert({ where: { phone: '+966511333331' }, update: {}, create: { phone: '+966511333331', role: 'VENDOR', status: 'ACTIVE', language: 'en' } }),
    prisma.user.upsert({ where: { phone: '+966511333332' }, update: {}, create: { phone: '+966511333332', role: 'VENDOR', status: 'ACTIVE', language: 'ar' } }),
    // DJ / Entertainment
    prisma.user.upsert({ where: { phone: '+966511444441' }, update: {}, create: { phone: '+966511444441', role: 'VENDOR', status: 'ACTIVE', language: 'ar' } }),
    prisma.user.upsert({ where: { phone: '+966511444442' }, update: {}, create: { phone: '+966511444442', role: 'VENDOR', status: 'ACTIVE', language: 'ar' } }),
    // Photography
    prisma.user.upsert({ where: { phone: '+966511555551' }, update: {}, create: { phone: '+966511555551', role: 'VENDOR', status: 'ACTIVE', language: 'en' } }),
    prisma.user.upsert({ where: { phone: '+966511555552' }, update: {}, create: { phone: '+966511555552', role: 'VENDOR', status: 'ACTIVE', language: 'ar' } }),
    // Flowers
    prisma.user.upsert({ where: { phone: '+966511666661' }, update: {}, create: { phone: '+966511666661', role: 'VENDOR', status: 'ACTIVE', language: 'ar' } }),
    prisma.user.upsert({ where: { phone: '+966511666662' }, update: {}, create: { phone: '+966511666662', role: 'VENDOR', status: 'ACTIVE', language: 'ar' } }),
  ]);

  // ── Vendor profiles ───────────────────────────────────────────────────────
  const vendorDefs = [
    // Decoration
    {
      userId: vendorUsers[0].id,
      businessName: 'Royal Decorations',
      businessNameAr: 'ديكورات رويال',
      category: 'DECORATION' as const,
      description: 'Premium event decoration services for all occasions.',
      descriptionAr: 'خدمات ديكور فاخرة لجميع المناسبات.',
      commercialRegistration: 'CR-1001-DEC-A',
      basePrice: 2500,
      serviceArea: 'Riyadh',
      status: 'APPROVED' as const,
      overallRating: 4.8,
      totalReviews: 47,
    },
    {
      userId: vendorUsers[1].id,
      businessName: 'Dream Decor Studio',
      businessNameAr: 'استوديو ديكور الأحلام',
      category: 'DECORATION' as const,
      description: 'Creative decoration themes for every event style.',
      descriptionAr: 'تصاميم ديكور إبداعية لكل مناسبة.',
      commercialRegistration: 'CR-1002-DEC-B',
      basePrice: 1800,
      serviceArea: 'Riyadh, Jeddah',
      status: 'APPROVED' as const,
      overallRating: 4.3,
      totalReviews: 22,
    },
    // Catering
    {
      userId: vendorUsers[2].id,
      businessName: 'Crown Catering',
      businessNameAr: 'كراون كيترينج',
      category: 'CATERING' as const,
      description: 'Traditional Saudi and international cuisine catering.',
      descriptionAr: 'تقديم الطعام السعودي التقليدي والعالمي.',
      commercialRegistration: 'CR-2001-CAT-A',
      basePrice: 4000,
      serviceArea: 'Riyadh',
      status: 'APPROVED' as const,
      overallRating: 4.9,
      totalReviews: 83,
    },
    {
      userId: vendorUsers[3].id,
      businessName: 'Al-Nakheel Catering',
      businessNameAr: 'مطاعم النخيل للضيافة',
      category: 'CATERING' as const,
      description: 'Authentic Najdi cuisine and buffet services.',
      descriptionAr: 'مأكولات نجدية أصيلة وخدمة البوفيه.',
      commercialRegistration: 'CR-2002-CAT-B',
      basePrice: 3200,
      serviceArea: 'Riyadh, Dammam',
      status: 'APPROVED' as const,
      overallRating: 4.6,
      totalReviews: 51,
    },
    // Cake
    {
      userId: vendorUsers[4].id,
      businessName: 'Sweet Moments Bakery',
      businessNameAr: 'مخبز اللحظات الحلوة',
      category: 'CAKE' as const,
      description: 'Custom cakes and dessert tables for special events.',
      descriptionAr: 'كيكات مخصصة وطاولات حلوى للمناسبات.',
      commercialRegistration: 'CR-3001-CAK-A',
      basePrice: 800,
      serviceArea: 'Riyadh',
      status: 'APPROVED' as const,
      overallRating: 5.0,
      totalReviews: 118,
    },
    {
      userId: vendorUsers[5].id,
      businessName: 'Layali Sweets',
      businessNameAr: 'حلويات ليالي',
      category: 'CAKE' as const,
      description: 'Arabic sweets and custom fondant cakes.',
      descriptionAr: 'حلويات عربية وكيكات فوندان مخصصة.',
      commercialRegistration: 'CR-3002-CAK-B',
      basePrice: 650,
      serviceArea: 'Riyadh, Jeddah',
      status: 'APPROVED' as const,
      overallRating: 4.5,
      totalReviews: 34,
    },
    // DJ Entertainment
    {
      userId: vendorUsers[6].id,
      businessName: 'Pulse Events DJ',
      businessNameAr: 'بولس إيفنتس دي جي',
      category: 'DJ_ENTERTAINMENT' as const,
      description: 'Professional DJ and sound system rental.',
      descriptionAr: 'دي جي احترافي وتأجير أنظمة الصوت.',
      commercialRegistration: 'CR-4001-ENT-A',
      basePrice: 1500,
      serviceArea: 'Riyadh',
      status: 'APPROVED' as const,
      overallRating: 4.7,
      totalReviews: 29,
    },
    {
      userId: vendorUsers[7].id,
      businessName: 'Noghoom Entertainment',
      businessNameAr: 'نغوم للترفيه',
      category: 'DJ_ENTERTAINMENT' as const,
      description: 'Arabic music and live performance packages.',
      descriptionAr: 'موسيقى عربية وعروض مباشرة.',
      commercialRegistration: 'CR-4002-ENT-B',
      basePrice: 2000,
      serviceArea: 'Riyadh, Jeddah, Makkah',
      status: 'APPROVED' as const,
      overallRating: 4.4,
      totalReviews: 17,
    },
    // Photography
    {
      userId: vendorUsers[8].id,
      businessName: 'Lens & Light Photography',
      businessNameAr: 'لنز آند لايت للتصوير',
      category: 'PHOTOGRAPHY' as const,
      description: 'Professional photography and photo booth services.',
      descriptionAr: 'تصوير احترافي وبوث صور.',
      commercialRegistration: 'CR-5001-PHO-A',
      basePrice: 1800,
      serviceArea: 'Riyadh',
      status: 'APPROVED' as const,
      overallRating: 4.9,
      totalReviews: 62,
    },
    {
      userId: vendorUsers[9].id,
      businessName: 'Laqtat Studio',
      businessNameAr: 'استوديو لقطة',
      category: 'PHOTOGRAPHY' as const,
      description: 'Candid event photography with drone coverage.',
      descriptionAr: 'تصوير تلقائي مع تصوير بالطائرة المسيّرة.',
      commercialRegistration: 'CR-5002-PHO-B',
      basePrice: 2200,
      serviceArea: 'Riyadh, Dammam',
      status: 'APPROVED' as const,
      overallRating: 4.6,
      totalReviews: 41,
    },
    // Flowers
    {
      userId: vendorUsers[10].id,
      businessName: 'Blossom Floral Design',
      businessNameAr: 'بلوسوم لتنسيق الزهور',
      category: 'FLOWERS' as const,
      description: 'Luxury floral arrangements and bridal bouquets.',
      descriptionAr: 'تنسيقات زهور فاخرة وباقات عرائس.',
      commercialRegistration: 'CR-6001-FLO-A',
      basePrice: 1200,
      serviceArea: 'Riyadh',
      status: 'APPROVED' as const,
      overallRating: 4.8,
      totalReviews: 55,
    },
    {
      userId: vendorUsers[11].id,
      businessName: 'Rawdha Flowers',
      businessNameAr: 'روضة للزهور',
      category: 'FLOWERS' as const,
      description: 'Fresh imported flowers for all event types.',
      descriptionAr: 'زهور مستوردة طازجة لجميع المناسبات.',
      commercialRegistration: 'CR-6002-FLO-B',
      basePrice: 900,
      serviceArea: 'Riyadh, Jeddah',
      status: 'APPROVED' as const,
      overallRating: 4.2,
      totalReviews: 19,
    },
  ];

  const vendorProfiles: { id: string; userId: string; category: string }[] = [];

  for (const def of vendorDefs) {
    const existing = await prisma.vendorProfile.findFirst({ where: { userId: def.userId } });
    let profile: any;
    if (existing) {
      profile = existing;
    } else {
      profile = await prisma.vendorProfile.create({
        data: {
          userId: def.userId,
          businessName: def.businessName,
          businessNameAr: def.businessNameAr,
          category: def.category,
          description: def.description,
          descriptionAr: def.descriptionAr,
          commercialRegistration: def.commercialRegistration,
          basePrice: def.basePrice,
          serviceArea: def.serviceArea,
          status: def.status,
          overallRating: def.overallRating,
          totalReviews: def.totalReviews,
        },
      });
    }
    vendorProfiles.push({ id: profile.id, userId: def.userId, category: def.category });
  }

  const [decV1, decV2, catV1, catV2, cakV1, cakV2, djV1, djV2, phoV1, phoV2, floV1, floV2] = vendorProfiles;

  // ─── Booking 1: PENDING_CONFIRMATION (active confirmation window) ──────────
  const booking1 = await prisma.booking.upsert({
    where: { id: 'demo-booking-001' },
    update: {},
    create: {
      id: 'demo-booking-001',
      customerId: customer1.id,
      eventDate: futureDate(14),
      eventType: 'GENDER_REVEAL',
      guestCount: 80,
      notes: 'Pink and blue theme. Surprise reveal at 8 PM.',
      notesAr: 'تيمة وردي وأزرق. الكشف المفاجئ الساعة 8 مساءً.',
      status: 'PENDING_CONFIRMATION',
      totalAmount: 4100,
    },
  });

  await prisma.bookingItem.upsert({
    where: { id: 'demo-item-001-dec' },
    update: {},
    create: {
      id: 'demo-item-001-dec',
      bookingId: booking1.id,
      vendorId: decV1.id,
      category: 'DECORATION',
      agreedPrice: 2500,
      confirmationStatus: 'PENDING',
      confirmationDeadline: new Date(Date.now() + 90 * 60 * 1000),
    },
  });

  await prisma.bookingItem.upsert({
    where: { id: 'demo-item-001-cak' },
    update: {},
    create: {
      id: 'demo-item-001-cak',
      bookingId: booking1.id,
      vendorId: cakV1.id,
      category: 'CAKE',
      agreedPrice: 800,
      confirmationStatus: 'CONFIRMED',
      confirmationDeadline: new Date(Date.now() + 90 * 60 * 1000),
      respondedAt: new Date(Date.now() - 15 * 60 * 1000),
    },
  });

  await prisma.bookingItem.upsert({
    where: { id: 'demo-item-001-flo' },
    update: {},
    create: {
      id: 'demo-item-001-flo',
      bookingId: booking1.id,
      vendorId: floV1.id,
      category: 'FLOWERS',
      agreedPrice: 800,
      confirmationStatus: 'PENDING',
      confirmationDeadline: new Date(Date.now() + 90 * 60 * 1000),
    },
  });

  // ─── Booking 2: FULLY_CONFIRMED → ready for payment ───────────────────────
  const booking2 = await prisma.booking.upsert({
    where: { id: 'demo-booking-002' },
    update: {},
    create: {
      id: 'demo-booking-002',
      customerId: customer2.id,
      eventDate: futureDate(30),
      eventType: 'BIRTHDAY',
      guestCount: 150,
      notes: 'Vintage garden party theme.',
      status: 'FULLY_CONFIRMED',
      totalAmount: 8500,
    },
  });

  await prisma.bookingItem.upsert({
    where: { id: 'demo-item-002-cat' },
    update: {},
    create: {
      id: 'demo-item-002-cat',
      bookingId: booking2.id,
      vendorId: catV1.id,
      category: 'CATERING',
      agreedPrice: 4000,
      confirmationStatus: 'CONFIRMED',
      respondedAt: new Date(Date.now() - 60 * 60 * 1000),
    },
  });

  await prisma.bookingItem.upsert({
    where: { id: 'demo-item-002-dec' },
    update: {},
    create: {
      id: 'demo-item-002-dec',
      bookingId: booking2.id,
      vendorId: decV2.id,
      category: 'DECORATION',
      agreedPrice: 1800,
      confirmationStatus: 'CONFIRMED',
      respondedAt: new Date(Date.now() - 45 * 60 * 1000),
    },
  });

  await prisma.bookingItem.upsert({
    where: { id: 'demo-item-002-pho' },
    update: {},
    create: {
      id: 'demo-item-002-pho',
      bookingId: booking2.id,
      vendorId: phoV1.id,
      category: 'PHOTOGRAPHY',
      agreedPrice: 1800,
      confirmationStatus: 'CONFIRMED',
      respondedAt: new Date(Date.now() - 30 * 60 * 1000),
    },
  });

  await prisma.bookingItem.upsert({
    where: { id: 'demo-item-002-dj' },
    update: {},
    create: {
      id: 'demo-item-002-dj',
      bookingId: booking2.id,
      vendorId: djV1.id,
      category: 'DJ_ENTERTAINMENT',
      agreedPrice: 900,
      confirmationStatus: 'CONFIRMED',
      respondedAt: new Date(Date.now() - 20 * 60 * 1000),
    },
  });

  // ─── Booking 3: COMPLETED with reviews ─────────────────────────────────────
  const booking3 = await prisma.booking.upsert({
    where: { id: 'demo-booking-003' },
    update: {},
    create: {
      id: 'demo-booking-003',
      customerId: customer1.id,
      eventDate: pastDate(7),
      eventType: 'WEDDING',
      guestCount: 200,
      notes: 'Traditional Saudi wedding.',
      notesAr: 'زفاف سعودي تقليدي.',
      status: 'COMPLETED',
      totalAmount: 9300,
    },
  });

  const b3ItemCat = await prisma.bookingItem.upsert({
    where: { id: 'demo-item-003-cat' },
    update: {},
    create: {
      id: 'demo-item-003-cat',
      bookingId: booking3.id,
      vendorId: catV1.id,
      category: 'CATERING',
      agreedPrice: 5000,
      confirmationStatus: 'CONFIRMED',
      respondedAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000),
    },
  });

  const b3ItemDec = await prisma.bookingItem.upsert({
    where: { id: 'demo-item-003-dec' },
    update: {},
    create: {
      id: 'demo-item-003-dec',
      bookingId: booking3.id,
      vendorId: decV1.id,
      category: 'DECORATION',
      agreedPrice: 2500,
      confirmationStatus: 'CONFIRMED',
      respondedAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000),
    },
  });

  const b3ItemPho = await prisma.bookingItem.upsert({
    where: { id: 'demo-item-003-pho' },
    update: {},
    create: {
      id: 'demo-item-003-pho',
      bookingId: booking3.id,
      vendorId: phoV2.id,
      category: 'PHOTOGRAPHY',
      agreedPrice: 1800,
      confirmationStatus: 'CONFIRMED',
      respondedAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000),
    },
  });

  // Payment for completed booking
  const payment3 = await prisma.payment.upsert({
    where: { bookingId: booking3.id },
    update: {},
    create: {
      bookingId: booking3.id,
      moyasarId: 'demo_payment_completed_001',
      amount: 9300,
      currency: 'SAR',
      status: 'CAPTURED',
    },
  });

  // Payment splits for completed booking
  for (const [itemId, vendorId, gross, commission] of [
    [b3ItemCat.id, catV1.id, 5000, 12],
    [b3ItemDec.id, decV1.id, 2500, 15],
    [b3ItemPho.id, phoV2.id, 1800, 15],
  ] as [string, string, number, number][]) {
    const commissionAmount = (gross * commission) / 100;
    const existing = await prisma.paymentSplit.findFirst({
      where: { paymentId: payment3.id, vendorId },
    });
    if (!existing) {
      await prisma.paymentSplit.create({
        data: {
          paymentId: payment3.id,
          vendorId,
          grossAmount: gross,
          commissionRate: commission,
          commissionAmount,
          netAmount: gross - commissionAmount,
          isPaidOut: true,
          paidOutAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
        },
      });
    }
  }

  // Reviews for completed booking
  await prisma.review.upsert({
    where: { bookingItemId: b3ItemCat.id },
    update: {},
    create: {
      bookingItemId: b3ItemCat.id,
      customerId: customer1.id,
      vendorId: catV1.id,
      ratingOverall: 5,
      ratingPunctuality: 5,
      ratingQuality: 5,
      ratingValue: 4,
      comment: 'The food was absolutely spectacular! Guests were very impressed.',
      commentAr: 'كان الطعام رائعاً بكل المقاييس! أثنى عليه جميع الضيوف.',
      vendorResponse: 'Thank you so much! It was a pleasure serving your special day.',
      vendorResponseAr: 'شكراً جزيلاً! كان شرفاً لنا خدمة يومكم المميز.',
      vendorRespondedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
    },
  });

  await prisma.review.upsert({
    where: { bookingItemId: b3ItemDec.id },
    update: {},
    create: {
      bookingItemId: b3ItemDec.id,
      customerId: customer1.id,
      vendorId: decV1.id,
      ratingOverall: 5,
      ratingPunctuality: 4,
      ratingQuality: 5,
      ratingValue: 5,
      comment: 'Beautiful decorations, exactly what we envisioned.',
      commentAr: 'ديكور جميل جداً، بالضبط كما تخيلناه.',
    },
  });

  await prisma.review.upsert({
    where: { bookingItemId: b3ItemPho.id },
    update: {},
    create: {
      bookingItemId: b3ItemPho.id,
      customerId: customer1.id,
      vendorId: phoV2.id,
      ratingOverall: 4,
      ratingPunctuality: 5,
      ratingQuality: 4,
      ratingValue: 4,
      comment: 'Great photos, delivered on time. Would recommend.',
      commentAr: 'صور رائعة وتسليم في الوقت المحدد. أنصح به.',
    },
  });

  // ─── Booking 4: CANCELLED (declined vendor) ────────────────────────────────
  const booking4 = await prisma.booking.upsert({
    where: { id: 'demo-booking-004' },
    update: {},
    create: {
      id: 'demo-booking-004',
      customerId: customer3.id,
      eventDate: futureDate(10),
      eventType: 'BABY_SHOWER',
      guestCount: 40,
      status: 'CANCELLED',
      totalAmount: 2800,
    },
  });

  await prisma.bookingItem.upsert({
    where: { id: 'demo-item-004-cat' },
    update: {},
    create: {
      id: 'demo-item-004-cat',
      bookingId: booking4.id,
      vendorId: catV2.id,
      category: 'CATERING',
      agreedPrice: 2000,
      confirmationStatus: 'DECLINED',
      respondedAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
      declineReason: 'Fully booked on this date',
    },
  });

  await prisma.bookingItem.upsert({
    where: { id: 'demo-item-004-cak' },
    update: {},
    create: {
      id: 'demo-item-004-cak',
      bookingId: booking4.id,
      vendorId: cakV2.id,
      category: 'CAKE',
      agreedPrice: 800,
      confirmationStatus: 'TIMEOUT',
    },
  });

  console.log('\n✅ Demo seed complete!\n');
  console.log('Test accounts (OTP: 123456 for all):');
  console.log('  Admin:       +966500000000');
  console.log('  Customer 1:  +966501111111  (Nora Al-Rashidi — AR)');
  console.log('  Customer 2:  +966502222222  (Sarah Mitchell  — EN)');
  console.log('  Customer 3:  +966503333333  (Fatima Al-Otaibi — AR)');
  console.log('  Vendors:     +96651{1111111…6666662} (12 vendors, all APPROVED)');
  console.log('\nDemo bookings:');
  console.log('  demo-booking-001  PENDING_CONFIRMATION  (customer1, 2 weeks out)');
  console.log('  demo-booking-002  FULLY_CONFIRMED       (customer2, 1 month out, ready to pay)');
  console.log('  demo-booking-003  COMPLETED + PAID      (customer1, 1 week ago, has reviews)');
  console.log('  demo-booking-004  CANCELLED             (customer3, declined + timeout)');
  console.log('\nAdmin:', adminUser.id);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
