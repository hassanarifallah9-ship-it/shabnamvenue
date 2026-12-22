import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { SiteHeader } from '@/components/public/site-header'
import { SiteFooter } from '@/components/public/site-footer'
import { seo } from '@/data/site'

export function PublicLayout() {
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: pathname === '/' ? 'auto' : 'smooth' })
  }, [pathname])

  useEffect(() => {
    const pageKey = pathname === '/' ? 'home' : pathname.replace(/^\//, '').split('/')[0]
    const pageSeo =
      pageKey in seo.pages
        ? seo.pages[pageKey as keyof typeof seo.pages]
        : { title: seo.defaultTitle, description: seo.defaultDescription }

    document.title = pageSeo.title

    const meta = document.querySelector('meta[name="description"]')
    if (meta) meta.setAttribute('content', pageSeo.description)
  }, [pathname])

  return (
    <div className="public-site-canvas flex min-h-screen flex-col" data-public-site>
      <SiteHeader />
      <main className="flex-1">
        <Outlet />
      </main>
      <SiteFooter />
    </div>
  )
}