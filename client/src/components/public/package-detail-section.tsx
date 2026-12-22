import { cn } from '@/lib/utils'
import type { VenuePackage, VenuePackageInclusion } from '@/lib/public-api'
import {
  packageDetailTitle,
  packageIntroParagraphs,
  packagePageFootnotes,
} from '@/data/packages-page'
import { packagePortraitImage } from '@/data/reference-assets'

function inclusionDisplay(inc: VenuePackageInclusion): string | null {
  if (inc.isIncluded) return inc.label
  if (/cutlery/i.test(inc.label)) return 'No cutlery included'
  return null
}

function PackageCopy({ pkg }: { pkg: VenuePackage }) {
  const title = packageDetailTitle(pkg.name, pkg.tagline)
  const paragraphs = packageIntroParagraphs(pkg.description)
  const footnote =
    packagePageFootnotes[pkg.code.toUpperCase()] ??
    'Contact us for pricing and a package tailored to your event.'
  const bullets = pkg.inclusions
    .map(inclusionDisplay)
    .filter((label): label is string => Boolean(label))
  const footnoteBold = pkg.code.toUpperCase() === 'PLATINUM'

  return (
    <>
      <h2 className="public-package-detail-title text-left text-charcoal">{title}</h2>
      {paragraphs.map((text, index) => (
        <p
          key={text.slice(0, 48)}
          className={index === 0 ? 'public-packages-lead mt-4 sm:mt-5' : 'public-packages-body mt-3 sm:mt-4'}
        >
          {text}
        </p>
      ))}
      {bullets.length > 0 ? (
        <ul className="public-packages-body public-packages-list mt-5 sm:mt-6">
          {bullets.map((label) => (
            <li key={label}>{label}</li>
          ))}
        </ul>
      ) : null}
      <p
        className={cn(
          'public-packages-body mt-6 sm:mt-8 md:mt-10',
          footnoteBold && 'font-semibold text-charcoal'
        )}
      >
        {footnote}
      </p>
    </>
  )
}

/** One package per row — responsive from mobile through desktop. */
export function PackageDetailSection({
  pkg,
  imageOnRight,
  isFirst,
}: {
  pkg: VenuePackage
  /** Silver / Platinum: text left, image right on lg+ */
  imageOnRight: boolean
  isFirst?: boolean
}) {
  const imageSrc = packagePortraitImage(pkg.code)
  const image = (
    <div
      className={cn(
        'order-2 mx-auto w-full min-w-0 max-w-[17rem] sm:max-w-[19rem]',
        'md:mx-0 md:max-w-none',
        imageOnRight ? 'md:order-2 md:pl-3 lg:pl-4 xl:pl-8' : 'md:order-1 md:pr-3 lg:pr-4 xl:pr-8'
      )}
    >
      <img
        src={imageSrc}
        alt={`${pkg.name} at Shabnam Venue`}
        className="aspect-[400/544] w-full rounded-xl object-cover shadow-sm sm:rounded-[1.25rem]"
        loading="lazy"
      />
    </div>
  )
  const copy = (
    <div
      className={cn(
        'order-1 min-w-0',
        imageOnRight
          ? 'md:order-1 md:pl-0 md:pr-2 lg:pl-4 lg:pr-2 xl:pl-8 xl:pr-4'
          : 'md:order-2 md:pl-2 md:pr-0 lg:pl-6 lg:pr-2 xl:pl-10 xl:pr-4'
      )}
    >
      <PackageCopy pkg={pkg} />
    </div>
  )

  return (
    <section
      className={cn(
        'bg-white px-4 py-10 sm:px-6 sm:py-12 md:py-16 lg:py-20',
        !isFirst && 'border-t border-black/5'
      )}
    >
      <div
        className={cn(
          'mx-auto grid max-w-6xl items-start gap-8 sm:gap-10 md:gap-12 lg:gap-14 xl:max-w-[72rem] xl:gap-16',
          imageOnRight
            ? 'md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]'
            : 'md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]'
        )}
      >
        {imageOnRight ? (
          <>
            {copy}
            {image}
          </>
        ) : (
          <>
            {image}
            {copy}
          </>
        )}
      </div>
    </section>
  )
}