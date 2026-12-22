import type { BookingFoodCourse } from '@/lib/admin-api'
import type { MenuItem } from '@/lib/public-api'

export interface FoodPackageLimits {
  canape: number
  starter: number
  premiumStarter: number
  main: number
  premiumMain: number
  dessert: number
  starterVegMin?: number
  starterNonVegMin?: number
  mainVegMin?: number
  mainNonVegMin?: number
  unlimited?: boolean
}

export const CUSTOM_FOOD_PACKAGE_CODE = 'CUSTOM'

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
}

export function courseForMenuCategorySlug(categorySlug: string): BookingFoodCourse | null {
  for (const [course, slugs] of Object.entries(COURSE_CATEGORY_SLUGS) as Array<
    [BookingFoodCourse, string[]]
  >) {
    if (slugs.includes(categorySlug)) return course
  }
  return null
}

export const FOOD_PACKAGE_LIMITS: Record<string, FoodPackageLimits> = {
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
}

export type FoodPick = { menuItemId: string; course: BookingFoodCourse }

const COURSE_LIMIT_KEY: Record<
  BookingFoodCourse,
  keyof Pick<
    FoodPackageLimits,
    'canape' | 'starter' | 'premiumStarter' | 'main' | 'premiumMain' | 'dessert'
  >
> = {
  CANAPE: 'canape',
  STARTER: 'starter',
  PREMIUM_STARTER: 'premiumStarter',
  MAIN: 'main',
  PREMIUM_MAIN: 'premiumMain',
  DESSERT: 'dessert',
}

const COURSE_LABEL: Record<BookingFoodCourse, string> = {
  CANAPE: 'Canapés',
  STARTER: 'Starters',
  PREMIUM_STARTER: 'Premium starters',
  MAIN: 'Mains',
  PREMIUM_MAIN: 'Premium mains',
  DESSERT: 'Desserts',
}

export function isMenuItemVeg(item: Pick<MenuItem, 'isVegetarian' | 'isVegan'>): boolean {
  return item.isVegetarian || item.isVegan
}

function vegNonVegCounts(
  picks: FoodPick[],
  course: 'STARTER' | 'MAIN',
  itemById: Map<string, Pick<MenuItem, 'isVegetarian' | 'isVegan'>>
): { veg: number; nonVeg: number } {
  let veg = 0
  let nonVeg = 0
  for (const pick of picks) {
    if (pick.course !== course) continue
    const item = itemById.get(pick.menuItemId)
    if (!item) continue
    if (isMenuItemVeg(item)) veg += 1
    else nonVeg += 1
  }
  return { veg, nonVeg }
}

function mixCaps(
  limits: FoodPackageLimits,
  course: 'STARTER' | 'MAIN'
): { vegMin?: number; nonVegMin?: number; maxVeg?: number; maxNonVeg?: number } {
  const total = course === 'STARTER' ? limits.starter : limits.main
  const vegMin = course === 'STARTER' ? limits.starterVegMin : limits.mainVegMin
  const nonVegMin = course === 'STARTER' ? limits.starterNonVegMin : limits.mainNonVegMin
  if (vegMin == null || nonVegMin == null) {
    return { vegMin, nonVegMin }
  }
  return {
    vegMin,
    nonVegMin,
    maxVeg: total - nonVegMin,
    maxNonVeg: total - vegMin,
  }
}

export type FoodPickValidation =
  | { ok: true }
  | { ok: false; title: string; description: string }

export function canAddFoodPick(
  picks: FoodPick[],
  limits: FoodPackageLimits,
  packageName: string,
  menuItem: MenuItem,
  course: BookingFoodCourse,
  itemById: Map<string, Pick<MenuItem, 'isVegetarian' | 'isVegan'>>
): FoodPickValidation {
  if (limits.unlimited) {
    return { ok: true }
  }

  const max = limits[COURSE_LIMIT_KEY[course]]
  const current = picks.filter((p) => p.course === course).length
  if (current >= max) {
    return {
      ok: false,
      title: 'Limit reached',
      description: `${COURSE_LABEL[course]} limit is ${max} for this food package.`,
    }
  }

  if (course !== 'STARTER' && course !== 'MAIN') {
    return { ok: true }
  }

  const caps = mixCaps(limits, course)
  if (caps.maxVeg == null || caps.maxNonVeg == null) {
    return { ok: true }
  }

  const counts = vegNonVegCounts(picks, course, itemById)
  const isVeg = isMenuItemVeg(menuItem)
  const vegAfter = counts.veg + (isVeg ? 1 : 0)
  const nonVegAfter = counts.nonVeg + (isVeg ? 0 : 1)
  const label = course === 'STARTER' ? 'starters' : 'mains'

  if (isVeg && vegAfter > caps.maxVeg) {
    return {
      ok: false,
      title: 'Package rule',
      description: `${packageName}: choose only ${caps.maxVeg} vegetarian ${label} and ${caps.maxNonVeg} non-vegetarian ${label} (${caps.vegMin} veg + ${caps.nonVegMin} non-veg).`,
    }
  }

  if (!isVeg && nonVegAfter > caps.maxNonVeg) {
    return {
      ok: false,
      title: 'Package rule',
      description: `${packageName}: choose ${caps.vegMin} vegetarian and ${caps.nonVegMin} non-vegetarian ${label}. You cannot add another non-vegetarian dish.`,
    }
  }

  return { ok: true }
}

export function isFoodPackageSelectionComplete(
  picks: FoodPick[],
  limits: FoodPackageLimits,
  packageName: string,
  itemById: Map<string, Pick<MenuItem, 'isVegetarian' | 'isVegan'>>
): FoodPickValidation {
  if (limits.unlimited) {
    if (picks.length === 0) {
      return {
        ok: false,
        title: 'Choose dishes',
        description: `Select at least one dish for ${packageName}.`,
      }
    }
    return { ok: true }
  }

  const courseChecks: Array<[BookingFoodCourse, number]> = [
    ['CANAPE', limits.canape],
    ['STARTER', limits.starter],
    ['PREMIUM_STARTER', limits.premiumStarter],
    ['MAIN', limits.main],
    ['PREMIUM_MAIN', limits.premiumMain],
    ['DESSERT', limits.dessert],
  ]

  for (const [course, max] of courseChecks) {
    if (max === 0) continue
    const count = picks.filter((p) => p.course === course).length
    if (count < max) {
      return {
        ok: false,
        title: 'Incomplete food selection',
        description: `Select all ${COURSE_LABEL[course].toLowerCase()} for ${packageName} (${count}/${max} chosen).`,
      }
    }
  }

  return validateFoodPicksForSubmit(picks, limits, packageName, itemById)
}

export function validateFoodPicksForSubmit(
  picks: FoodPick[],
  limits: FoodPackageLimits,
  packageName: string,
  itemById: Map<string, Pick<MenuItem, 'isVegetarian' | 'isVegan'>>
): FoodPickValidation {
  if (limits.unlimited) {
    return picks.length > 0 ? { ok: true } : {
      ok: false,
      title: 'Choose dishes',
      description: `Select at least one dish for ${packageName}.`,
    }
  }

  const courseChecks: Array<[BookingFoodCourse, number]> = [
    ['CANAPE', limits.canape],
    ['STARTER', limits.starter],
    ['PREMIUM_STARTER', limits.premiumStarter],
    ['MAIN', limits.main],
    ['PREMIUM_MAIN', limits.premiumMain],
    ['DESSERT', limits.dessert],
  ]

  const counts: Record<BookingFoodCourse, number> = {
    CANAPE: 0,
    STARTER: 0,
    PREMIUM_STARTER: 0,
    MAIN: 0,
    PREMIUM_MAIN: 0,
    DESSERT: 0,
  }
  for (const pick of picks) counts[pick.course] += 1

  for (const [course, max] of courseChecks) {
    if (counts[course] > max) {
      return {
        ok: false,
        title: 'Food limit exceeded',
        description: `${COURSE_LABEL[course]} limit is ${max} for ${packageName}.`,
      }
    }
  }

  for (const course of ['STARTER', 'MAIN'] as const) {
    const caps = mixCaps(limits, course)
    if (caps.vegMin == null || caps.nonVegMin == null) continue
    const total = course === 'STARTER' ? limits.starter : limits.main
    if (counts[course] === 0) continue
    const { veg, nonVeg } = vegNonVegCounts(picks, course, itemById)
    const label = course === 'STARTER' ? 'starters' : 'mains'

    if (caps.maxVeg != null && veg > caps.maxVeg) {
      return {
        ok: false,
        title: 'Package rule',
        description: `${packageName}: too many vegetarian ${label}. Use ${caps.vegMin} veg and ${caps.nonVegMin} non-veg.`,
      }
    }
    if (caps.maxNonVeg != null && nonVeg > caps.maxNonVeg) {
      return {
        ok: false,
        title: 'Package rule',
        description: `${packageName}: too many non-vegetarian ${label}. Use ${caps.vegMin} veg and ${caps.nonVegMin} non-veg.`,
      }
    }
    if (counts[course] === total) {
      if (veg < caps.vegMin) {
        return {
          ok: false,
          title: 'Package rule',
          description: `${packageName}: select at least ${caps.vegMin} vegetarian ${label} and ${caps.nonVegMin} non-vegetarian ${label}.`,
        }
      }
      if (nonVeg < caps.nonVegMin) {
        return {
          ok: false,
          title: 'Package rule',
          description: `${packageName}: select at least ${caps.vegMin} vegetarian ${label} and ${caps.nonVegMin} non-vegetarian ${label}.`,
        }
      }
    }
  }

  return { ok: true }
}

export function packageMixSummary(limits: FoodPackageLimits): string | null {
  if (limits.unlimited) {
    return 'No dish limits — full menu below.'
  }
  if (limits.starterVegMin != null && limits.starterNonVegMin != null) {
    const parts = [
      `starters ${limits.starterVegMin} veg + ${limits.starterNonVegMin} non-veg`,
    ]
    if (limits.mainVegMin != null && limits.mainNonVegMin != null) {
      parts.push(`mains ${limits.mainVegMin} veg + ${limits.mainNonVegMin} non-veg`)
    }
    return `Mix required: ${parts.join('; ')}.`
  }
  return null
}