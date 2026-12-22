const gbpFormatter = new Intl.NumberFormat('en-GB', {
  style: 'currency',
  currency: 'GBP',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
})

/** Format integer pence as GBP (e.g. 125000 → £1,250). Null/undefined → contact for pricing. */
export function formatGbp(pricePence: number | null | undefined): string {
  if (pricePence == null) return 'Contact for pricing'
  return gbpFormatter.format(pricePence / 100)
}