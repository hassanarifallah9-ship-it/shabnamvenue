import { BookingFoodCourse } from '@prisma/client';

export type FoodPackageCode =
  | 'ESSENTIAL'
  | 'SIGNATURE_FEAST'
  | 'LUXURY_DINING'
  | 'GRAND_BANQUET'
  | 'CUSTOM';

export const CUSTOM_FOOD_PACKAGE_CODE = 'CUSTOM' as const;

export interface FoodPackageLimits {
  canape: number;
  starter: number;
  premiumStarter: number;
  main: number;
  premiumMain: number;
  dessert: number;
  /** Signature Feast requires veg/non-veg mix */
  starterVegMin?: number;
  starterNonVegMin?: number;
  mainVegMin?: number;
  mainNonVegMin?: number;
  /** Custom package — any dishes from full menu, no caps */
  unlimited?: boolean;
}

export const FOOD_PACKAGE_LIMITS: Record<FoodPackageCode, FoodPackageLimits> = {
  ESSENTIAL: {
    canape: 0,
    starter: 2,
    premiumStarter: 0,
    main: 2,
    premiumMain: 0,
    dessert: 1,
  },
  SIGNATURE_FEAST: {
    canape: 0,
    starter: 3,
    premiumStarter: 0,
    main: 3,
    premiumMain: 0,
    dessert: 2,
    starterVegMin: 1,
    starterNonVegMin: 2,
    mainVegMin: 1,
    mainNonVegMin: 2,
  },
  LUXURY_DINING: {
    canape: 1,
    starter: 3,
    premiumStarter: 1,
    main: 4,
    premiumMain: 0,
    dessert: 3,
  },
  GRAND_BANQUET: {
    canape: 2,
    starter: 3,
    premiumStarter: 2,
    main: 2,
    premiumMain: 2,
    dessert: 3,
  },
  CUSTOM: {
    canape: 0,
    starter: 0,
    premiumStarter: 0,
    main: 0,
    premiumMain: 0,
    dessert: 0,
    unlimited: true,
  },
};

const COURSE_CATEGORY_SLUGS: Record<BookingFoodCourse, string[]> = {
  CANAPE: ['canapes'],
  STARTER: ['vegetarian-starters', 'non-vegetarian-starters'],
  PREMIUM_STARTER: ['premium-starters'],
  MAIN: [
    'meat-curries',
    'signature-chicken-curries',
    'signature-vegetable-curries',
    'biryani-pilau',
    'rice',
    'sides',
    'salads',
  ],
  PREMIUM_MAIN: ['premium-curries'],
  DESSERT: ['desserts'],
};

export function isFoodPackageCode(code: string): code is FoodPackageCode {
  return code in FOOD_PACKAGE_LIMITS;
}

export function isCustomFoodPackage(code: string): boolean {
  return code === CUSTOM_FOOD_PACKAGE_CODE;
}

export function courseForMenuCategorySlug(categorySlug: string): BookingFoodCourse | null {
  for (const [course, slugs] of Object.entries(COURSE_CATEGORY_SLUGS) as Array<
    [BookingFoodCourse, string[]]
  >) {
    if (slugs.includes(categorySlug)) return course;
  }
  return null;
}

export function courseAllowsCategorySlug(
  course: BookingFoodCourse,
  categorySlug: string
): boolean {
  return COURSE_CATEGORY_SLUGS[course].includes(categorySlug);
}

export function courseLimitKey(
  course: BookingFoodCourse
): keyof Pick<
  FoodPackageLimits,
  'canape' | 'starter' | 'premiumStarter' | 'main' | 'premiumMain' | 'dessert'
> {
  switch (course) {
    case 'CANAPE':
      return 'canape';
    case 'STARTER':
      return 'starter';
    case 'PREMIUM_STARTER':
      return 'premiumStarter';
    case 'MAIN':
      return 'main';
    case 'PREMIUM_MAIN':
      return 'premiumMain';
    case 'DESSERT':
      return 'dessert';
  }
}