import { Link } from 'react-router-dom'
import { referenceAssets } from '@/data/reference-assets'
import { referenceFooterLinks, siteContact } from '@/data/site'
import { cn } from '@/lib/utils'

const linkClass =
  'text-sm text-charcoal/90 transition hover:text-navy [text-shadow:0_1px_0_rgba(255,255,255,0.65)]'

export function SiteFooter() {
  const year = new Date().getFullYear()

  return (
    <footer className="site-footer border-t border-black/10 bg-transparent text-charcoal">
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-7 md:py-8">
        {/* Desktop — logo in true center column */}
        <div className="hidden lg:grid lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:items-center lg:gap-6 xl:gap-8">
          <div className="justify-self-start text-sm leading-relaxed">
            <a href={siteContact.emailHref} className={cn('block', linkClass)}>
              {siteContact.email}
            </a>
            <a href={siteContact.businessEmailHref} className={cn('mt-1 block', linkClass)}>
              {siteContact.businessEmail}
            </a>
            <a
              href={siteContact.whatsappHref}
              target="_blank"
              rel="noreferrer"
              className={cn('mt-2 inline-block font-medium', linkClass)}
            >
              WhatsApp Now
            </a>
          </div>

          <Link
            to="/"
            className="flex shrink-0 justify-center px-2 xl:px-3"
            aria-label={`${siteContact.name} home`}
          >
            <img
              src={referenceAssets.logoFooter}
              alt={siteContact.name}
              className="site-footer-logo h-[6.25rem] w-auto max-w-[min(100%,18rem)] object-contain object-center xl:h-[7rem] xl:max-w-[19rem]"
              width={304}
              height={240}
              loading="lazy"
              decoding="async"
            />
          </Link>

          <nav aria-label="Footer" className="justify-self-end">
            <ul className="flex flex-nowrap items-center justify-end gap-x-5 text-sm xl:gap-x-6">
              {referenceFooterLinks.map((link) => (
                <li key={link.href} className="shrink-0">
                  <Link to={link.href} className={cn('whitespace-nowrap', linkClass)}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        {/* Mobile / tablet */}
        <div className="flex flex-col items-center gap-5 text-center sm:gap-6 lg:hidden">
          <Link to="/" className="flex justify-center" aria-label={`${siteContact.name} home`}>
            <img
              src={referenceAssets.logoFooter}
              alt={siteContact.name}
              className="site-footer-logo h-[5.75rem] w-auto max-w-[min(100%,17rem)] object-contain sm:h-24"
              width={272}
              height={216}
              loading="lazy"
              decoding="async"
            />
          </Link>

          <div className="text-sm leading-relaxed">
            <a href={siteContact.emailHref} className={cn('block', linkClass)}>
              {siteContact.email}
            </a>
            <a href={siteContact.businessEmailHref} className={cn('mt-1 block', linkClass)}>
              {siteContact.businessEmail}
            </a>
            <a
              href={siteContact.whatsappHref}
              target="_blank"
              rel="noreferrer"
              className={cn('mt-2 inline-block font-medium', linkClass)}
            >
              WhatsApp Now
            </a>
          </div>

          <nav aria-label="Footer">
            <ul className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-sm sm:gap-x-5">
              {referenceFooterLinks.map((link) => (
                <li key={link.href}>
                  <Link to={link.href} className={linkClass}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <p className="mt-6 text-center text-[10px] font-medium uppercase tracking-[0.14em] text-charcoal/70 sm:mt-7 sm:text-[11px]">
          All rights reserved | Copyright {siteContact.name} {year}
        </p>
        <p className="mt-1.5 text-center">
          <Link
            to="/admin/login"
            className="text-[10px] text-charcoal/55 hover:text-charcoal [text-shadow:0_1px_0_rgba(255,255,255,0.5)]"
          >
            Staff login
          </Link>
        </p>
      </div>
    </footer>
  )
}