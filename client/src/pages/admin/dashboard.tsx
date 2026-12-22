import { useCallback, useEffect, useState } from 'react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  CalendarCheck,
  Download,
  Package,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'
import { useToast } from '@/components/ui/toast'
import { useAuth } from '@/contexts/auth-context'
import { fetchDashboardStats, type DashboardStatsResponse } from '@/lib/admin-api'
import { formatGbp } from '@/lib/format'
import {
  adminPage,
  adminPageHeader,
  adminPageHeaderText,
  adminPageTitle,
  adminStatGrid4,
} from '@/lib/admin-page-shell'

function MiniSparkline({ points }: { points: number[] }) {
  const safe = points.length >= 2 ? points : [0, ...points, 0]
  const max = Math.max(...safe, 1)
  const min = Math.min(...safe, 0)
  const range = Math.max(max - min, 1)
  const w = 84
  const h = 28

  const coords = safe
    .map((val, idx) => {
      const x = (idx / (safe.length - 1)) * w
      const y = h - ((val - min) / range) * (h - 6) - 3
      return `${x.toFixed(1)},${y.toFixed(1)}`
    })
    .join(' ')

  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="overflow-visible" aria-hidden>
      <polyline
        fill="none"
        stroke="#000000"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={coords}
      />
    </svg>
  )
}

function CircularRing({ percent }: { percent: number }) {
  const clamped = Math.max(0, Math.min(100, percent))
  const r = 18
  const circ = 2 * Math.PI * r
  const offset = circ - (clamped / 100) * circ

  return (
    <div className="relative flex h-12 w-12 shrink-0 items-center justify-center">
      <svg className="h-12 w-12 -rotate-90" viewBox="0 0 44 44" aria-hidden>
        <circle cx="22" cy="22" r={r} fill="none" stroke="#E5E5E5" strokeWidth="4" />
        <circle
          cx="22"
          cy="22"
          r={r}
          fill="none"
          stroke="#000000"
          strokeWidth="4"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          strokeLinecap="round"
        />
      </svg>
      <span className="absolute text-[11px] font-semibold text-black">{clamped}%</span>
    </div>
  )
}

export function DashboardPage() {
  const { user } = useAuth()
  const { toast } = useToast()
  const [stats, setStats] = useState<DashboardStatsResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [chartMetric, setChartMetric] = useState<'revenueGbp' | 'bookings'>('revenueGbp')

  const loadStats = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) setRefreshing(true)
      try {
        const data = await fetchDashboardStats()
        setStats(data)
      } catch {
        toast({
          title: 'Could not load dashboard metrics',
          description: 'Please refresh and try again.',
          variant: 'error',
        })
      } finally {
        setLoading(false)
        setRefreshing(false)
      }
    },
    [toast]
  )

  useEffect(() => {
    void loadStats()
  }, [loadStats])

  const downloadCsv = () => {
    if (!stats) return
    const header = ['Month', 'Bookings', 'Enquiries', 'Revenue (GBP)']
    const rows = stats.monthlyTrend.map((m) => [
      m.month,
      String(m.bookings),
      String(m.enquiries),
      String(m.revenueGbp),
    ])
    const csv = [header, ...rows].map((r) => r.join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `shabnam-venue-dashboard-${new Date().toISOString().slice(0, 10)}.csv`
    link.click()
    URL.revokeObjectURL(url)
  }

  if (loading && !stats) {
    return (
      <div className={adminPage}>
        <div className={adminStatGrid4}>
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-28 rounded-2xl" />
          ))}
        </div>
        <div className="grid gap-5 xl:grid-cols-12">
          <Skeleton className="h-80 rounded-2xl xl:col-span-8" />
          <Skeleton className="h-80 rounded-2xl xl:col-span-4" />
        </div>
      </div>
    )
  }

  const kpis = stats?.kpis
  const monthly = stats?.monthlyTrend ?? []
  const enquirySpark = monthly.map((m) => m.enquiries)
  const bookingSpark = monthly.map((m) => m.bookings)
  const revenueSpark = monthly.map((m) => m.revenueGbp)

  return (
    <div className={adminPage}>
      {/* Header Bar */}
      <div className={adminPageHeader}>
        <div className={adminPageHeaderText}>
          <h1 className={adminPageTitle}>Overview Dashboard</h1>
          <p className="mt-1 text-sm text-neutral-500">
            Welcome back, {user?.firstName}. Live venue enquiries, bookings, and offline payments.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void loadStats(true)}
          disabled={refreshing}
          className="inline-flex items-center gap-2 rounded-lg border border-black/15 bg-white px-3.5 py-2 text-xs font-medium text-black transition-colors hover:bg-neutral-100 disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Main 12-Col Grid matching reference layout */}
      <div className="grid gap-5 xl:grid-cols-12">
        {/* Left Main 8 Columns */}
        <div className="space-y-5 xl:col-span-8">
          {/* 4 KPI Cards Row */}
          <div className={adminStatGrid4}>
            <div className="flex flex-col justify-between rounded-2xl border border-black bg-white p-4">
              <div>
                <p className="text-xs font-medium text-neutral-500">Total Enquiries</p>
                <p className="mt-1 text-2xl font-bold tracking-tight text-black">
                  {kpis?.totalEnquiries ?? 0}
                </p>
              </div>
              <div className="mt-3 flex items-end justify-between gap-2">
                <MiniSparkline points={enquirySpark} />
                <span className="text-xs font-medium text-black">
                  {kpis?.newEnquiries ?? 0} new
                </span>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-2xl border border-black/10 bg-white p-4">
              <div>
                <p className="text-xs font-medium text-neutral-500">Confirmed Bookings</p>
                <p className="mt-1 text-2xl font-bold tracking-tight text-black">
                  {kpis?.confirmedBookings ?? 0}
                </p>
              </div>
              <div className="mt-3 flex items-end justify-between gap-2">
                <MiniSparkline points={bookingSpark} />
                <span className="text-xs font-medium text-neutral-600">
                  {kpis?.provisionalBookings ?? 0} hold
                </span>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-2xl border border-black/10 bg-white p-4">
              <div>
                <p className="text-xs font-medium text-neutral-500">Event Paid</p>
                <p className="mt-1 text-2xl font-bold tracking-tight text-black">
                  {formatGbp(kpis?.eventPaidPence ?? 0)}
                </p>
              </div>
              <div className="mt-3 flex items-end justify-between gap-2">
                <MiniSparkline points={revenueSpark} />
                <span className="text-xs font-medium text-neutral-600">Verified</span>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-2xl border border-black/10 bg-white p-4">
              <div>
                <p className="text-xs font-medium text-neutral-500">Event Remaining</p>
                <p className="mt-1 text-2xl font-bold tracking-tight text-black">
                  {formatGbp(kpis?.eventRemainingPence ?? 0)}
                </p>
              </div>
              <div className="mt-3 flex items-end justify-between gap-2">
                <MiniSparkline points={bookingSpark} />
                <span className="text-xs font-medium text-neutral-600">
                  {kpis?.bookingCustomersCount ?? 0} cust.
                </span>
              </div>
            </div>
          </div>

          {/* Middle Overview Area Chart */}
          <div className="rounded-2xl border border-black/10 bg-white p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-black">
                  Bookings &amp; Revenue Overview
                </h2>
                <p className="text-xs text-neutral-500">Last 6 months live trend</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  aria-label="Chart metric"
                  value={chartMetric}
                  onChange={(e) =>
                    setChartMetric(e.target.value as 'revenueGbp' | 'bookings')
                  }
                  className="rounded-lg border border-black/15 bg-white px-3 py-1.5 text-xs font-medium text-black focus:outline-none"
                >
                  <option value="revenueGbp">Revenue (£)</option>
                  <option value="bookings">Bookings count</option>
                </select>
                <button
                  type="button"
                  onClick={downloadCsv}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-black px-3.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-neutral-800"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download CSV
                </button>
              </div>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthly} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
                  <defs>
                    <linearGradient id="bwAreaFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#000000" stopOpacity={0.14} />
                      <stop offset="100%" stopColor="#000000" stopOpacity={0.01} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E5E5" vertical={false} />
                  <XAxis
                    dataKey="month"
                    tick={{ fill: '#525252', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: '#525252', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    allowDecimals={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      border: '1px solid #171717',
                      borderRadius: '8px',
                      color: '#000000',
                      fontSize: '12px',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey={chartMetric}
                    name={chartMetric === 'revenueGbp' ? 'Revenue (£)' : 'Bookings'}
                    stroke="#000000"
                    strokeWidth={2}
                    fill="url(#bwAreaFill)"
                    activeDot={{ r: 5, fill: '#000000', stroke: '#FFFFFF', strokeWidth: 2 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Bottom 3 Highlights Row (like "Top Sessions") */}
          <div className="rounded-2xl border border-black/10 bg-white p-5">
            <div className="grid items-center gap-4 lg:grid-cols-12">
              <div className="lg:col-span-3">
                <h2 className="text-base font-semibold text-black">Venue Highlights</h2>
                <p className="mt-1 text-xs leading-relaxed text-neutral-500">
                  Live package, slot, and security deposit summary across bookings.
                </p>
              </div>
              <div className="grid gap-3 sm:grid-cols-3 lg:col-span-9">
                <div className="flex flex-col justify-between rounded-xl border border-black/15 bg-white p-4">
                  <Package className="h-5 w-5 text-black" />
                  <div className="mt-3">
                    <p className="text-sm font-semibold text-black">
                      {stats?.topPackage ? stats.topPackage.name : 'No bookings yet'}
                    </p>
                    <p className="text-[11px] text-neutral-500">Top Venue Package</p>
                    <p className="mt-2 text-lg font-bold text-black">
                      {stats?.topPackage?.count ?? 0}{' '}
                      <span className="text-xs font-normal text-neutral-500">booking(s)</span>
                    </p>
                  </div>
                </div>

                <div className="flex flex-col justify-between rounded-xl border border-black/15 bg-white p-4">
                  <CalendarCheck className="h-5 w-5 text-black" />
                  <div className="mt-3">
                    <p className="text-sm font-semibold text-black">Morning / Evening / Night</p>
                    <p className="text-[11px] text-neutral-500">Active Slot Split</p>
                    <p className="mt-2 text-lg font-bold text-black">
                      {stats?.slotBreakdown.morning ?? 0}M · {stats?.slotBreakdown.evening ?? 0}E ·{' '}
                      {stats?.slotBreakdown.night ?? 0}N
                    </p>
                  </div>
                </div>

                <div className="flex flex-col justify-between rounded-xl border border-black/15 bg-white p-4">
                  <ShieldCheck className="h-5 w-5 text-black" />
                  <div className="mt-3">
                    <p className="text-sm font-semibold text-black">Security Deposits</p>
                    <p className="text-[11px] text-neutral-500">
                      Returned {formatGbp(kpis?.depositReturnedPence ?? 0)} · Ded{' '}
                      {formatGbp(kpis?.depositDeductedPence ?? 0)}
                    </p>
                    <p className="mt-2 text-lg font-bold text-black">
                      {formatGbp(kpis?.depositHeldPence ?? 0)}{' '}
                      <span className="text-xs font-normal text-neutral-500">held</span>
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Sidebar 4 Columns */}
        <div className="space-y-5 xl:col-span-4">
          {/* Top Right Radar Chart ("Bookings by Event Type") */}
          <div className="rounded-2xl border border-black/10 bg-white p-5">
            <div className="mb-2 flex items-center justify-between">
              <h2 className="text-base font-semibold text-black">Bookings by Event Type</h2>
              <span className="text-xs text-neutral-500">{kpis?.totalBookings ?? 0} total</span>
            </div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={stats?.eventTypeBreakdown ?? []}>
                  <PolarGrid stroke="#E5E5E5" />
                  <PolarAngleAxis
                    dataKey="eventType"
                    tick={{ fill: '#171717', fontSize: 11 }}
                  />
                  <Radar
                    name="Bookings"
                    dataKey="count"
                    stroke="#000000"
                    strokeWidth={2}
                    fill="#000000"
                    fillOpacity={0.14}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      border: '1px solid #171717',
                      borderRadius: '8px',
                      color: '#000000',
                      fontSize: '12px',
                    }}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Bottom Right Statistics Card */}
          <div className="rounded-2xl border border-black/10 bg-white p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-black">Statistics</h2>
              <span className="text-xs text-neutral-500">Live rates</span>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3 rounded-xl border border-black/10 bg-white p-3.5">
                <div>
                  <p className="text-xs font-medium text-neutral-500">Enquiry Conversion</p>
                  <p className="text-xs text-neutral-400">
                    {kpis?.convertedEnquiries ?? 0} of {kpis?.totalEnquiries ?? 0} converted
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <CircularRing percent={stats?.rates.enquiryConversionPct ?? 0} />
                  <span className="text-lg font-bold text-black">
                    {kpis?.convertedEnquiries ?? 0}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 rounded-xl border border-black/10 bg-white p-3.5">
                <div>
                  <p className="text-xs font-medium text-neutral-500">Booking Confirmation</p>
                  <p className="text-xs text-neutral-400">
                    {kpis?.confirmedBookings ?? 0} of {kpis?.totalBookings ?? 0} confirmed
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <CircularRing percent={stats?.rates.bookingConfirmationPct ?? 0} />
                  <span className="text-lg font-bold text-black">
                    {kpis?.confirmedBookings ?? 0}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 rounded-xl border border-black/10 bg-white p-3.5">
                <div>
                  <p className="text-xs font-medium text-neutral-500">Total Contract Value</p>
                  <p className="text-xs text-neutral-400">Active bookings total</p>
                </div>
                <div className="flex items-center gap-3">
                  <MiniSparkline points={revenueSpark} />
                  <span className="text-lg font-bold text-black">
                    {formatGbp(kpis?.eventTotalPence ?? 0)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
