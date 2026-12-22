/** Shared responsive layout classes for admin pages (mobile → desktop). */
export const adminPage =
  'w-full min-w-0 max-w-full space-y-4 overflow-x-clip sm:space-y-5 text-black'

export const adminPageHeader =
  'flex flex-col gap-3 rounded-2xl border border-black/10 bg-white px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:px-5'

export const adminPageHeaderText = 'min-w-0 flex-1'

export const adminPageTitle = 'text-xl font-semibold tracking-tight text-black sm:text-2xl'

export const adminPageSubtitle = 'mt-1 text-sm text-neutral-500'

export const adminPageHeaderActions =
  'flex w-full shrink-0 flex-wrap items-center gap-2 sm:w-auto sm:justify-end'

export const adminStatGrid2 = 'grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4'

export const adminStatGrid3 =
  'grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3'

export const adminStatGrid4 =
  'grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4'

export const adminPanel =
  'min-w-0 rounded-2xl border border-black/10 bg-white p-4 sm:p-5'

export const adminPanelToolbar =
  'mb-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between'

export const adminFilterRow =
  'flex w-full flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end sm:justify-end'

export const adminSearchInput =
  'h-10 w-full min-w-0 border-black/15 text-sm text-black focus-visible:ring-black/20 sm:w-56'

export const adminDialog =
  'flex max-h-[min(92dvh,54rem)] w-full max-w-[calc(100vw-1rem)] flex-col overflow-hidden rounded-2xl border-0 shadow-2xl ring-1 ring-black/10'

export const adminDialogLg = `${adminDialog} sm:max-w-3xl lg:max-w-4xl`

export const adminDialogMd = `${adminDialog} sm:max-w-lg`

export const adminDialogXl = `${adminDialog} sm:max-w-2xl lg:max-w-3xl`