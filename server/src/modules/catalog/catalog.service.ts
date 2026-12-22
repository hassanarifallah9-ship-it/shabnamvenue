import { prisma } from '../../config/database';
import { AppError } from '../../utils/AppError';

function mapPackage<T extends {
  pricePence: number | null;
  inclusions?: Array<{
    id: string;
    label: string;
    isIncluded: boolean;
    sortOrder: number;
  }>;
}>(pkg: T) {
  return {
    ...pkg,
    priceDisplay: pkg.pricePence == null ? null : pkg.pricePence / 100,
  };
}

export async function listVenuePackages() {
  const packages = await prisma.venuePackage.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: 'asc' },
    include: {
      inclusions: { orderBy: { sortOrder: 'asc' } },
    },
  });

  return packages.map(mapPackage);
}

export async function listCateringPackages() {
  const packages = await prisma.cateringPackage.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: 'asc' },
  });

  return packages.map(mapPackage);
}

export async function listMenu() {
  const categories = await prisma.menuCategory.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: 'asc' },
    include: {
      items: {
        where: { isActive: true },
        orderBy: { sortOrder: 'asc' },
        select: {
          id: true,
          name: true,
          description: true,
          isVegetarian: true,
          isVegan: true,
          imagePath: true,
          sortOrder: true,
        },
      },
    },
  });

  return {
    categories,
    allergenNotice:
      'For allergen details, please speak to our team before you finalise any food choices.',
    menuGuideNote:
      'This is our full menu guide. When you visit, we will help you pick dishes that fit your food package and guest list.',
  };
}

export async function listFacilities() {
  const facilities = await prisma.facilityService.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: 'asc' },
    select: {
      id: true,
      code: true,
      name: true,
      description: true,
      allowsQuantity: true,
      quantityLabel: true,
      sortOrder: true,
      isOptional: true,
      // Intentionally omit pricePence from public API
    },
  });

  return facilities;
}

export async function listAdminVenuePackages() {
  const packages = await prisma.venuePackage.findMany({
    orderBy: { sortOrder: 'asc' },
    include: {
      inclusions: { orderBy: { sortOrder: 'asc' } },
      _count: { select: { bookings: true, enquiries: true } },
    },
  });

  return packages.map(mapPackage);
}

export interface UpdateVenuePackageInclusionInput {
  id?: string;
  label: string;
  isIncluded: boolean;
  sortOrder?: number;
}

export interface UpdateVenuePackageInput {
  name?: string;
  tagline?: string | null;
  description?: string | null;
  pricePence?: number | null;
  capacityMin?: number;
  capacityMax?: number;
  isActive?: boolean;
  isFeatured?: boolean;
  inclusions?: UpdateVenuePackageInclusionInput[];
}

export async function updateAdminVenuePackage(id: string, input: UpdateVenuePackageInput) {
  const existing = await prisma.venuePackage.findUnique({
    where: { id },
    include: { inclusions: true },
  });
  if (!existing) {
    throw new AppError(404, 'NOT_FOUND', 'Venue package not found');
  }

  if (input.inclusions !== undefined) {
    const keptIds = input.inclusions.map((row) => row.id).filter(Boolean) as string[];
    for (const row of input.inclusions) {
      if (!row.id) continue;
      const belongs = existing.inclusions.some((inc) => inc.id === row.id);
      if (!belongs) {
        throw new AppError(400, 'VALIDATION_ERROR', 'Invalid inclusion id for this package');
      }
    }

    await prisma.$transaction([
      prisma.venuePackageInclusion.deleteMany({
        where: {
          packageId: id,
          ...(keptIds.length > 0 ? { id: { notIn: keptIds } } : {}),
        },
      }),
      ...input.inclusions.map((row, index) => {
        const label = row.label.trim();
        const sortOrder = row.sortOrder ?? index;
        if (row.id) {
          return prisma.venuePackageInclusion.update({
            where: { id: row.id },
            data: { label, isIncluded: row.isIncluded, sortOrder },
          });
        }
        return prisma.venuePackageInclusion.create({
          data: {
            packageId: id,
            label,
            isIncluded: row.isIncluded,
            sortOrder,
          },
        });
      }),
    ]);
  }

  const updated = await prisma.venuePackage.update({
    where: { id },
    data: {
      ...(input.name !== undefined ? { name: input.name.trim() } : {}),
      ...(input.tagline !== undefined ? { tagline: input.tagline?.trim() || null } : {}),
      ...(input.description !== undefined
        ? { description: input.description?.trim() || null }
        : {}),
      ...(input.pricePence !== undefined ? { pricePence: input.pricePence } : {}),
      ...(input.capacityMin !== undefined ? { capacityMin: input.capacityMin } : {}),
      ...(input.capacityMax !== undefined ? { capacityMax: input.capacityMax } : {}),
      ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
      ...(input.isFeatured !== undefined ? { isFeatured: input.isFeatured } : {}),
    },
    include: {
      inclusions: { orderBy: { sortOrder: 'asc' } },
      _count: { select: { bookings: true, enquiries: true } },
    },
  });

  return mapPackage(updated);
}

export async function listAdminCateringCatalog() {
  const [cateringPackages, menuCategories] = await Promise.all([
    prisma.cateringPackage.findMany({
      orderBy: { sortOrder: 'asc' },
      include: {
        _count: { select: { bookings: true, enquiries: true } },
      },
    }),
    prisma.menuCategory.findMany({
      orderBy: { sortOrder: 'asc' },
      include: {
        items: {
          orderBy: { sortOrder: 'asc' },
        },
      },
    }),
  ]);

  return {
    cateringPackages: cateringPackages.map(mapPackage),
    menuCategories,
  };
}

export interface UpdateCateringPackageInput {
  name?: string;
  description?: string | null;
  pricePence?: number;
  isActive?: boolean;
}

export async function updateAdminCateringPackage(
  id: string,
  input: UpdateCateringPackageInput
) {
  const existing = await prisma.cateringPackage.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError(404, 'NOT_FOUND', 'Catering package not found');
  }

  const updated = await prisma.cateringPackage.update({
    where: { id },
    data: {
      ...(input.name !== undefined ? { name: input.name.trim() } : {}),
      ...(input.description !== undefined
        ? { description: input.description?.trim() || null }
        : {}),
      ...(input.pricePence !== undefined ? { pricePence: input.pricePence } : {}),
      ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
    },
    include: {
      _count: { select: { bookings: true, enquiries: true } },
    },
  });

  return mapPackage(updated);
}
