import { PrismaClient } from '@prisma/client';
import { foodPackageDetails, menuCategories } from './seed-menu-data';

/**
 * Seeds customer-facing catalog data for Shabnam Venue from verified venue guides.
 */
export async function seedCatalog(prisma: PrismaClient): Promise<void> {
  console.log('Seeding venue packages, food packages, menu and facilities...');

  // Package copy aligned with https://shabnamvenue.com/packages
  // Hire prices for Silver/Gold/Platinum are project-supplied figures (£1,260 / £1,260 / £1,840).
  // Live website invites contact for pricing; Small Hall has no published figure.
  const silver = await prisma.venuePackage.upsert({
    where: { code: 'SILVER' },
    update: {
      name: 'Silver Package',
      tagline: 'Elegant Dry Venue Experience (Up to 100 Guests)',
      description:
        'Perfect for intimate celebrations with the flexibility to create your event your way. Enjoy a beautifully presented venue space designed for smaller gatherings while maintaining comfort, elegance, and convenience for your guests.',
      pricePence: 126000,
      capacityMin: 1,
      capacityMax: 100,
      sortOrder: 1,
      isActive: true,
      isFeatured: false,
      imagePath: '/assets/images/venue/grand-hall-01.webp',
    },
    create: {
      code: 'SILVER',
      name: 'Silver Package',
      slug: 'silver',
      tagline: 'Elegant Dry Venue Experience (Up to 100 Guests)',
      description:
        'Perfect for intimate celebrations with the flexibility to create your event your way. Enjoy a beautifully presented venue space designed for smaller gatherings while maintaining comfort, elegance, and convenience for your guests.',
      pricePence: 126000,
      capacityMin: 1,
      capacityMax: 100,
      sortOrder: 1,
      isActive: true,
      imagePath: '/assets/images/venue/grand-hall-01.webp',
    },
  });

  const gold = await prisma.venuePackage.upsert({
    where: { code: 'GOLD' },
    update: {
      name: 'Gold Package',
      tagline: 'Stylish Celebrations with Added Flexibility (Up to 160 Guests)',
      description:
        'Designed for larger celebrations that deserve sophistication, space, and a seamless experience. Our Gold Package offers the perfect balance of elegance and flexibility, allowing you to personalise your event while enjoying premium venue facilities.',
      pricePence: 126000,
      capacityMin: 1,
      capacityMax: 160,
      sortOrder: 2,
      isActive: true,
      isFeatured: true,
      imagePath: '/assets/images/venue/grand-hall-02.webp',
    },
    create: {
      code: 'GOLD',
      name: 'Gold Package',
      slug: 'gold',
      tagline: 'Stylish Celebrations with Added Flexibility (Up to 160 Guests)',
      description:
        'Designed for larger celebrations that deserve sophistication, space, and a seamless experience. Our Gold Package offers the perfect balance of elegance and flexibility, allowing you to personalise your event while enjoying premium venue facilities.',
      pricePence: 126000,
      capacityMin: 1,
      capacityMax: 160,
      sortOrder: 2,
      isActive: true,
      isFeatured: true,
      imagePath: '/assets/images/venue/grand-hall-02.webp',
    },
  });

  const platinum = await prisma.venuePackage.upsert({
    where: { code: 'PLATINUM' },
    update: {
      name: 'Platinum Package',
      tagline: 'The Complete Luxury Event Experience (Up to 230 Guests)',
      description:
        'An all-inclusive premium package crafted for unforgettable celebrations and stress-free event planning. From elegant décor to exceptional hospitality, our Platinum Package delivers a truly luxurious experience where every detail is professionally managed for you.',
      pricePence: 184000,
      capacityMin: 1,
      capacityMax: 230,
      sortOrder: 3,
      isActive: true,
      isFeatured: true,
      imagePath: '/assets/images/venue/reception-hall-01.webp',
    },
    create: {
      code: 'PLATINUM',
      name: 'Platinum Package',
      slug: 'platinum',
      tagline: 'The Complete Luxury Event Experience (Up to 230 Guests)',
      description:
        'An all-inclusive premium package crafted for unforgettable celebrations and stress-free event planning. From elegant décor to exceptional hospitality, our Platinum Package delivers a truly luxurious experience where every detail is professionally managed for you.',
      pricePence: 184000,
      capacityMin: 1,
      capacityMax: 230,
      sortOrder: 3,
      isActive: true,
      isFeatured: true,
      imagePath: '/assets/images/venue/reception-hall-01.webp',
    },
  });

  const smallHall = await prisma.venuePackage.upsert({
    where: { code: 'SMALL_HALL' },
    update: {
      name: 'Small Hall Package',
      tagline: 'Professional & Intimate Event Space',
      description:
        'Perfect for workshops, meetings, training sessions, and private gatherings. A comfortable and professional setting designed for smaller-scale events requiring privacy, focus, and flexibility. Customisable packages available — contact us for pricing and tailored arrangements.',
      pricePence: null,
      capacityMin: 1,
      capacityMax: 50,
      sortOrder: 4,
      isActive: true,
      isFeatured: false,
      imagePath: '/assets/images/venue/event-space-01.webp',
    },
    create: {
      code: 'SMALL_HALL',
      name: 'Small Hall Package',
      slug: 'small-hall',
      tagline: 'Professional & Intimate Event Space',
      description:
        'Perfect for workshops, meetings, training sessions, and private gatherings. A comfortable and professional setting designed for smaller-scale events requiring privacy, focus, and flexibility. Customisable packages available — contact us for pricing and tailored arrangements.',
      pricePence: null,
      capacityMin: 1,
      capacityMax: 50,
      sortOrder: 4,
      isActive: true,
      imagePath: '/assets/images/venue/event-space-01.webp',
    },
  });

  const packageInclusions: Record<string, Array<{ label: string; isIncluded: boolean }>> = {
    [silver.id]: [
      { label: 'Exclusive venue hire (Gold Hall)', isIncluded: true },
      { label: 'Capacity for up to 100 guests', isIncluded: true },
      { label: 'Tables, chairs & premium tablecloths included', isIncluded: true },
      { label: 'Cutlery included', isIncluded: true },
      { label: 'Professional cleaning staff provided', isIncluded: true },
      { label: 'Flexibility to arrange your own catering & décor', isIncluded: true },
    ],
    [gold.id]: [
      { label: 'Exclusive venue hire (Gold Hall)', isIncluded: true },
      { label: 'Capacity for up to 160 guests', isIncluded: true },
      { label: 'Tables, chairs & premium tablecloths included', isIncluded: true },
      { label: 'Access to sound system', isIncluded: true },
      { label: 'Dedicated cleaning staff provided', isIncluded: true },
      { label: 'Flexible options for customised catering & décor', isIncluded: true },
      { label: 'Cutlery included', isIncluded: false },
    ],
    [platinum.id]: [
      { label: 'Exclusive venue hire (Grand Hall)', isIncluded: true },
      { label: 'Capacity for up to 230 guests', isIncluded: true },
      { label: 'Premium catering services available on demand', isIncluded: true },
      { label: 'Luxury décor & customised themed setups', isIncluded: true },
      { label: 'Professional sound system & atmospheric lighting', isIncluded: true },
      { label: 'Elegant buffet setup included', isIncluded: true },
      { label: 'Professional waiters for guest serving', isIncluded: true },
      { label: 'Full support staff & dedicated cleaning team', isIncluded: true },
    ],
    [smallHall.id]: [
      { label: 'Comfortable small hall venue setup', isIncluded: true },
      { label: 'Ideal for meetings, workshops & intimate gatherings', isIncluded: true },
      { label: 'Tables & chairs included', isIncluded: true },
      { label: 'Quiet and professional atmosphere', isIncluded: true },
      { label: 'Flexible seating & layout arrangements', isIncluded: true },
    ],
  };

  for (const [packageId, inclusions] of Object.entries(packageInclusions)) {
    await prisma.venuePackageInclusion.deleteMany({ where: { packageId } });
    await prisma.venuePackageInclusion.createMany({
      data: inclusions.map((inc, index) => ({
        packageId,
        label: inc.label,
        isIncluded: inc.isIncluded,
        sortOrder: index + 1,
      })),
    });
  }

  for (const pkg of foodPackageDetails) {
    const description = [pkg.description, ...pkg.inclusions.map((line) => `• ${line}`)].join('\n');
    await prisma.cateringPackage.upsert({
      where: { code: pkg.code },
      update: {
        name: pkg.name,
        slug: pkg.slug,
        description,
        pricePence: pkg.pricePence,
        sortOrder: pkg.sortOrder,
        isActive: true,
        imagePath: null,
      },
      create: {
        code: pkg.code,
        name: pkg.name,
        slug: pkg.slug,
        description,
        pricePence: pkg.pricePence,
        sortOrder: pkg.sortOrder,
        isActive: true,
        imagePath: null,
      },
    });
  }

  for (const cat of menuCategories) {
    const category = await prisma.menuCategory.upsert({
      where: { slug: cat.slug },
      update: {
        name: cat.name,
        sortOrder: cat.sortOrder,
        isActive: true,
        description: cat.description ?? null,
        imagePath: null,
      },
      create: {
        name: cat.name,
        slug: cat.slug,
        sortOrder: cat.sortOrder,
        isActive: true,
        description: cat.description ?? null,
        imagePath: null,
      },
    });

    await prisma.menuItem.deleteMany({ where: { categoryId: category.id } });
    await prisma.menuItem.createMany({
      data: cat.items.map((item, index) => ({
        categoryId: category.id,
        name: item.name,
        description: item.description,
        isVegetarian: item.isVegetarian ?? false,
        isVegan: item.isVegan ?? false,
        sortOrder: index + 1,
        isActive: true,
      })),
    });
  }

  // Every event already includes: 1 hall, 1 bridal room, 1 serving kitchen, 2 security (1 male + 1 female).
  // Only chargeable extras are listed for enquiry — not part of any venue package.
  const facilities = [
    {
      code: 'EXTRA_ROOM',
      name: 'Extra room',
      allowsQuantity: true,
      quantityLabel: 'How many extra rooms?',
      sortOrder: 1,
      description:
        'Extra charge. One bridal room is already included with every event. Add another room only if you need more space.',
    },
    {
      code: 'EXTRA_SECURITY',
      name: 'Extra security staff',
      allowsQuantity: true,
      quantityLabel: 'How many extra guards?',
      sortOrder: 2,
      description:
        'Extra charge. Two security guards (one male, one female) are already included. Request more only if you need them.',
    },
  ];

  // Turn off older facility options that are no longer offered as enquiry extras
  await prisma.facilityService.updateMany({
    where: {
      code: {
        in: [
          'ADDITIONAL_ROOM',
          'GARDEN',
          'SECURITY_STAFF',
          'ADDITIONAL_SECURITY',
          'ADDITIONAL_WAITERS',
          'ADDITIONAL_EVENT_STAFF',
          'EXTRA_CLEANING',
          'EXTRA_TABLES_CHAIRS',
          'ADDITIONAL_HOURS',
          'SOUND_LIGHTING',
          'CUSTOM_REQUIREMENTS',
        ],
      },
    },
    data: { isActive: false },
  });

  for (const facility of facilities) {
    await prisma.facilityService.upsert({
      where: { code: facility.code },
      update: {
        name: facility.name,
        allowsQuantity: facility.allowsQuantity,
        quantityLabel: facility.quantityLabel,
        sortOrder: facility.sortOrder,
        isActive: true,
        isOptional: true,
        description: facility.description,
        pricePence: null,
      },
      create: {
        code: facility.code,
        name: facility.name,
        allowsQuantity: facility.allowsQuantity,
        quantityLabel: facility.quantityLabel,
        sortOrder: facility.sortOrder,
        isActive: true,
        isOptional: true,
        description: facility.description,
        pricePence: null,
      },
    });
  }

  console.log('Catalog seed complete.');
}
