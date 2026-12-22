/** Sum `rem` column widths (e.g. `11rem`) into a table `min-width` for horizontal scroll. */
export function adminTableMinWidth(...widths: string[]): string {
  const total = widths.reduce((sum, w) => sum + Number.parseFloat(w), 0)
  return `${total}rem`
}