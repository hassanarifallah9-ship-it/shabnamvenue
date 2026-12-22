import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import { SocialIconLinks } from '@/components/public/social-icon-links'
import { referenceAssets } from '@/data/reference-assets'
import { publicHeaderNavLinks, siteContact } from '@/data/site'
import { cn } from '@/lib/utils'

const navLinkClass = (isActive: boolean) =>
  cn(
    'whitespace-nowrap text-[15px] font-normal tracking-[0.02em] transition-colors md:text-[17px] lg:text-lg',
    '[text-shadow:0_1px_10px_rgba(0,0,0,0.55)]',
    isActive
      ? 'text-white underline decoration-white underline-offset-[0.45rem]'
      : 'text-white/95 hover:text-white'
  )

export function SiteHeader() {
  const [open, setOpen] = useState(false)
  const location = useLocation()

  const closeMenu = () => setOpen(false)

  useEffect(() => {
    closeMenu()
  }, [location.pathname])

  useEffect(() => {
    if (!open) {
      document.body.style.overflow = ''
      document.documentElement.style.overflow = ''
      return
    }
    document.body.style.overflow = 'hidden'
    document.documentElement.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = ''
      document.documentElement.style.overflow = ''
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeMenu()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 border-b border-transparent bg-transparent">
        <div className="public-site-header-bar mx-auto flex w-full max-w-[92rem] items-center justify-between gap-2 pl-3 pr-3 sm:pl-6 sm:pr-5 md:pr-8 lg:grid lg:grid-cols-[1fr_auto_1fr] lg:gap-6 lg:pl-0 lg:pr-10">
          <Link
            to="/"
            className="flex min-w-0 shrink-0 items-center py-1 lg:justify-self-start lg:pl-4 xl:pl-[80px]"
            onClick={closeMenu}
          >
            <img
              src={referenceAssets.logo}
              alt={siteContact.name}
              className="h-12 w-auto max-w-[8.5rem] object-contain object-left drop-shadow-[0_2px_12px_rgba(0,0,0,0.45)] sm:h-14 sm:max-w-[10rem] md:h-16 md:max-w-[12rem] lg:h-[5.5rem] lg:max-w-[14rem]"
              width={224}
              height={88}
            />
          </Link>

          <nav
            className="hidden items-center justify-center gap-4 lg:flex xl:gap-6 2xl:gap-8"
            aria-label="Main"
          >
            {publicHeaderNavLinks.map((link) => (
              <NavLink
                key={link.href}
                to={link.href}
                end={link.href === '/'}
                className={({ isActive }) => navLinkClass(isActive)}
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex shrink-0 items-center justify-end gap-2 sm:gap-3 lg:justify-self-end">
            <SocialIconLinks
              variant="on-dark"
              className="flex"
              iconClassName="h-5 w-5 sm:h-6 sm:w-6 md:h-7 md:w-7"
            />
            <button
              type="button"
              className="inline-flex items-center gap-1.5 rounded-md px-2 py-2 text-[11px] font-medium uppercase tracking-[0.14em] text-white transition-colors [text-shadow:0_1px_8px_rgba(0,0,0,0.5)] hover:bg-white/10 sm:gap-2 sm:text-xs lg:hidden"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls="site-mobile-nav"
            >
              {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              <span className="hidden min-[380px]:inline">{open ? 'Close' : 'Menu'}</span>
            </button>
          </div>
        </div>
      </header>

      {open ? (
        <div
          id="site-mobile-nav"
          className="site-mobile-nav fixed inset-0 z-[60] lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Site menu"
        >
          <button
            type="button"
            className="absolute inset-0 bg-black/55 backdrop-blur-[2px]"
            aria-label="Close menu"
            onClick={closeMenu}
          />

          <div className="site-mobile-nav-panel relative ml-auto flex h-[100dvh] max-h-[100dvh] w-[min(100%,20.5rem)] flex-col border-l border-white/10 bg-[#141a26]/97 shadow-2xl sm:w-[22rem]">
            <div className="flex shrink-0 items-center justify-between border-b border-white/10 px-5 py-4 pt-[max(1rem,env(safe-area-inset-top))]">
              <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.22em] text-white/65">
                Navigation
              </span>
              <button
                type="button"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full text-white transition-colors hover:bg-white/10"
                onClick={closeMenu}
                aria-label="Close menu"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            <nav
              className="site-mobile-nav-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-3"
              aria-label="Mobile"
            >
              <ul className="divide-y divide-white/10">
                {publicHeaderNavLinks.map((link) => {
                  const isActive =
                    link.href === '/'
                      ? location.pathname === '/'
                      : location.pathname === link.href ||
                        location.pathname.startsWith(`${link.href}/`)
                  return (
                    <li key={link.href}>
                      <Link
                        to={link.href}
                        onClick={closeMenu}
                        className={cn(
                          'block py-3.5 font-display text-lg leading-snug tracking-tight transition-colors sm:py-4 sm:text-xl',
                          isActive ? 'text-[#d4bc8a]' : 'text-white/95 hover:text-[#e8d4a8]'
                        )}
                      >
                        {link.label}
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </nav>

            <div className="shrink-0 border-t border-white/10 px-5 py-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
              <SocialIconLinks className="justify-start" variant="on-dark" iconClassName="h-6 w-6" />
              <p className="mt-4 text-left text-xs leading-relaxed text-white/55">{siteContact.address.full}</p>
              <a
                href={siteContact.phoneHref}
                className="mt-2 block text-sm text-white/80 hover:text-white"
                onClick={closeMenu}
              >
                {siteContact.phone}
              </a>
            </div>
          </div>
        </div>
      ) : null}
    </>
  )
}