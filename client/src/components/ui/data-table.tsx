import {
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  useReactTable,
  type ColumnDef,
} from '@tanstack/react-table'
import { cn } from '@/lib/utils'
import { Pagination } from './pagination'
import { EmptyState } from '@/components/shared/empty-state'

type DataTableColumnMeta = {
  headerClassName?: string
  cellClassName?: string
  /** Used in <colgroup> for predictable column widths (e.g. `14%` or `8rem`). */
  colWidth?: string
}

interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[]
  data: TData[]
  emptyTitle?: string
  emptyDescription?: string
  tableLayout?: 'fixed' | 'auto'
  /** Minimum table width when `tableLayout` is fixed; enables horizontal scroll on narrow viewports. */
  minScrollWidth?: string
  /** Tighter vertical gaps between segmented rows. */
  rowSpacing?: 'default' | 'compact'
  /** `subtle` keeps rows aligned (no tilt/shadow). */
  rowHover?: 'lift' | 'subtle'
}

function columnMeta<TData, TValue>(
  columnDef: ColumnDef<TData, TValue>
): DataTableColumnMeta | undefined {
  return columnDef.meta as DataTableColumnMeta | undefined
}

function segmentedBorderClass(index: number, total: number, tone: 'body' | 'head' = 'body') {
  const border = tone === 'head' ? 'border-white/15' : 'border-black/10'
  if (total <= 1) {
    return `rounded-xl border ${border}`
  }
  if (index === 0) {
    return `rounded-l-xl border border-r-0 ${border}`
  }
  if (index === total - 1) {
    return `rounded-r-xl border border-l-0 ${border}`
  }
  return `border-y ${border}`
}

export function DataTable<TData, TValue>({
  columns,
  data,
  emptyTitle = 'No records found',
  emptyDescription = 'There is nothing to display yet.',
  tableLayout = 'fixed',
  minScrollWidth = '52rem',
  rowSpacing = 'default',
  rowHover = 'lift',
}: DataTableProps<TData, TValue>) {
  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize: 10 } },
  })

  if (data.length === 0) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />
  }

  return (
    <div className="w-full max-w-full min-w-0 space-y-4">
      <div className="admin-data-table-scroll w-full max-w-full min-w-0 overflow-x-auto overscroll-x-contain">
        <table
          className={cn(
            'w-full border-separate text-xs sm:text-sm',
            tableLayout === 'auto' ? 'min-w-0 table-auto' : 'table-fixed',
            rowSpacing === 'compact' ? 'border-spacing-y-1' : 'border-spacing-y-2'
          )}
          style={
            tableLayout === 'fixed'
              ? { minWidth: minScrollWidth, width: '100%' }
              : undefined
          }
        >
          <colgroup>
            {table.getHeaderGroups()[0]?.headers.map((header) => {
              const colWidth = columnMeta(header.column.columnDef)?.colWidth
              return (
                <col
                  key={header.id}
                  style={colWidth ? { width: colWidth } : undefined}
                />
              )
            })}
          </colgroup>
          <thead>
            {table.getHeaderGroups().map((headerGroup) => {
              const headerCount = headerGroup.headers.length
              return (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map((header, index) => (
                  <th
                    key={header.id}
                    className={cn(
                      'bg-neutral-750 px-2 py-2.5 text-left text-[10px] font-bold uppercase tracking-wide text-white sm:px-4 sm:py-3 sm:text-[13px]',
                      segmentedBorderClass(index, headerCount, 'head'),
                      columnMeta(header.column.columnDef)?.headerClassName
                    )}
                  >
                    {header.isPlaceholder
                      ? null
                      : flexRender(header.column.columnDef.header, header.getContext())}
                  </th>
                ))}
              </tr>
            )})}
          </thead>
          <tbody className="[perspective:1400px]">
            {table.getRowModel().rows.map((row) => {
              const cellCount = row.getVisibleCells().length
              return (
                <tr key={row.id} className="group relative">
                  {row.getVisibleCells().map((cell, index) => (
                    <td
                      key={cell.id}
                      className={cn(
                        'relative z-0 bg-white px-2 py-2.5 align-middle text-xs text-black sm:px-4 sm:py-3 sm:text-[13px]',
                        rowHover === 'subtle'
                          ? 'transition-colors duration-150 group-hover:bg-neutral-50'
                          : cn(
                              'transition-[transform,box-shadow,background-color] duration-200 ease-out',
                              'group-hover:z-10 group-hover:-translate-y-0.5 group-hover:-rotate-[0.35deg] group-hover:bg-neutral-100 group-hover:shadow-[0_6px_18px_rgba(0,0,0,0.07)]',
                              'motion-reduce:transition-none motion-reduce:group-hover:transform-none motion-reduce:group-hover:shadow-none'
                            ),
                        segmentedBorderClass(index, cellCount),
                        columnMeta(cell.column.columnDef)?.cellClassName
                      )}
                    >
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <Pagination
        page={table.getState().pagination.pageIndex + 1}
        pageCount={table.getPageCount()}
        onPageChange={(page) => table.setPageIndex(page - 1)}
      />
    </div>
  )
}