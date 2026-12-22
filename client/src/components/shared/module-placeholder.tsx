import type { LucideIcon } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { EmptyState } from './empty-state'
import { Badge } from '@/components/ui/badge'
import {
  adminPage,
  adminPageHeader,
  adminPageHeaderText,
  adminPageTitle,
  adminStatGrid3,
} from '@/lib/admin-page-shell'

interface ModulePlaceholderProps {
  title: string
  description: string
  icon: LucideIcon
  notes?: string[]
}

export function ModulePlaceholder({
  title,
  description,
  icon: Icon,
  notes = [],
}: ModulePlaceholderProps) {
  return (
    <div className={adminPage}>
      <div className={adminPageHeader}>
        <div className={adminPageHeaderText}>
          <div className="flex items-center gap-2">
            <Icon className="h-5 w-5 shrink-0 text-gold" />
            <h1 className={adminPageTitle}>{title}</h1>
          </div>
          <p className="mt-1 max-w-2xl text-sm text-muted">{description}</p>
        </div>
        <Badge variant="gold" className="w-fit shrink-0">
          Module placeholder
        </Badge>
      </div>

      <div className={adminStatGrid3}>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Records</CardTitle>
            <CardDescription>Live counts appear when data is connected</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-semibold text-navy">—</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Status</CardTitle>
            <CardDescription>Operational summary</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted">Awaiting business data</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Actions</CardTitle>
            <CardDescription>Available in a later prompt</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted">No actions enabled yet</p>
          </CardContent>
        </Card>
      </div>

      <EmptyState
        icon={Icon}
        title={`No ${title.toLowerCase()} data loaded`}
        description="This screen is a professional layout shell. Real venue data will be wired in subsequent development prompts — no sample prices, packages, or menus are invented here."
      />

      {notes.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Implementation notes</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="list-disc space-y-1 pl-5 text-sm text-muted">
              {notes.map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
