import { PublicPageBanner } from '@/components/public/public-page-banner'
import { PublicCtaBand } from '@/components/public/public-cta-band'
import { ReferenceSectionTitle } from '@/components/public/reference-section-title'
import { referenceAssets } from '@/data/reference-assets'

const ABOUT_LEAD =
  'At Shabnam Venue, we create elegant and memorable experiences for weddings, birthdays, corporate events, and private celebrations. With beautifully designed spaces, a luxurious ambiance, and exceptional attention to detail, we ensure every event feels truly special.'

const STORY_INTRO =
  'What began as a vision to provide a beautiful, welcoming, and elegant event space has grown into a trusted venue for weddings, celebrations, corporate events, and intimate gatherings'

const STORY_LEFT =
  'We understood the importance of having a venue that not only looks stunning but also makes guests feel comfortable, valued, and truly celebrated. With a focus on exceptional service, elegant surroundings, and attention to every detail, Shabnam Venue was built to create memorable moments that last a lifetime.'

const STORY_RIGHT =
  'Shabnam Venue was created from a passion for bringing people together and turning special occasions into unforgettable experiences. Today, we continue to host meaningful celebrations and cherished events, helping our clients bring their vision to life in a space designed for unforgettable memories.'

export function AboutPage() {
  return (
    <div className="public-about-page overflow-x-clip">
      <PublicPageBanner
        aboutHero
        taglineAfterLead
        textPanel
        title="About Us"
        lead={ABOUT_LEAD}
        subtitle="Creating Memories That Last a Lifetime"
        imageSrc={referenceAssets.about.heroBg}
        imageAlt="Wedding table styling at Shabnam Venue"
      />

      <section className="scroll-mt-[var(--public-header-h)] bg-white px-4 py-10 sm:px-6 sm:py-12 md:py-16">
        <div className="mx-auto min-w-0 max-w-6xl">
          <div className="flex flex-col gap-6 sm:gap-8 lg:grid lg:grid-cols-2 lg:items-start lg:gap-14">
            <ReferenceSectionTitle
              title="How it all started?"
              align="left"
              className="max-lg:max-w-[16rem] sm:max-lg:max-w-none lg:pt-2"
            />
            <div className="min-w-0 space-y-6 sm:space-y-8 lg:pt-2">
              <p className="public-body-copy text-sm leading-relaxed text-charcoal/90 sm:text-base">
                {STORY_INTRO}
              </p>
              <div className="grid w-full max-w-md grid-cols-2 gap-x-8 gap-y-3 sm:max-w-sm sm:gap-x-10">
                <AboutStat value="200+" label="Happy clients" />
                <AboutStat value="5" label="Star Rating" />
              </div>
            </div>
          </div>

          <img
            src={referenceAssets.about.storyBanner}
            alt="Wedding reception hall at Shabnam Venue"
            className="mt-8 aspect-[4/3] w-full rounded-xl object-cover shadow-md sm:mt-10 sm:aspect-[16/10] sm:rounded-2xl md:mt-14 md:aspect-auto md:max-h-[28rem]"
            loading="lazy"
          />
        </div>
      </section>

      <section className="border-t border-black/5 bg-white px-4 py-10 sm:px-6 sm:py-12 md:py-16">
        <div className="mx-auto grid min-w-0 max-w-6xl gap-8 sm:gap-10 md:grid-cols-2 md:gap-14">
          <p className="public-body-copy text-sm leading-relaxed text-charcoal/90 sm:text-base">{STORY_LEFT}</p>
          <p className="public-body-copy text-sm leading-relaxed text-charcoal/90 sm:text-base">{STORY_RIGHT}</p>
        </div>
      </section>

      <PublicCtaBand />
    </div>
  )
}

function AboutStat({ value, label }: { value: string; label: string }) {
  return (
    <div>
      <p className="font-sans text-xl font-medium tracking-tight text-[#10542A] sm:text-2xl md:text-3xl">
        {value}
      </p>
      <p className="public-body-copy mt-1 text-xs text-charcoal/85 sm:text-sm">{label}</p>
    </div>
  )
}