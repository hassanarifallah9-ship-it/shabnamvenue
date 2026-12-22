import { referenceAssets } from '@/data/reference-assets'

export const homePackagesSection = {
  title: 'Explore Our Packages',
} as const

export const homeHallBand = {
  title: 'Unique Hall & Intimate Hall',
  lead:
    'Choose from our grand hall for large celebrations or our intimate space for smaller gatherings. Each space is designed with elegance, comfort, and flexibility in mind.',
  halls: [
    {
      title: 'Large Event Hall',
      description:
        'Spacious and beautifully designed hall ideal for weddings, parties, and large gatherings.',
    },
    {
      title: 'Intimate Small Hall',
      description:
        'A comfortable and private space, perfect for meetings, workshops, and small gatherings.',
    },
  ],
} as const

export const homeAbout = {
  title: 'About Us',
  paragraphs: [
    'At Shabnam Venue, we believe every event deserves to feel special. Our beautifully designed halls, luxurious ambiance, and attention to detail make us the perfect choice for weddings, birthdays, corporate events, and private celebrations.',
    'Whether you’re planning a grand occasion or an intimate gathering, our team is dedicated to delivering an experience that is seamless, elegant, and truly memorable.',
    'Let us help you create an unforgettable experience. Book your date today and turn your vision into reality.',
  ],
  image: referenceAssets.about.storyBanner,
  ctaLabel: 'About Shabnam Venue',
  ctaHref: '/about',
} as const

export const homeServicesSection = {
  title: 'Everything You Need for a Perfect Event',
  lead: 'We take care of every detail so you can enjoy your special day stress-free.',
  backgroundImage: referenceAssets.contact.hero,
} as const

export const homeServices = [
  {
    title: 'Catering Service',
    text: 'Delicious menus tailored to your celebration.',
    image: referenceAssets.venue.interior01,
  },
  {
    title: 'Event Decor',
    text: 'Stylish, customisable décor to match your theme.',
    image: referenceAssets.venue.interior02,
  },
  {
    title: 'Lighting & Ambiance',
    text: 'Premium lighting for the perfect atmosphere.',
    image: referenceAssets.venue.interior03,
  },
  {
    title: 'DJ & Entertainment',
    text: 'Professional entertainment to keep energy high.',
    image: referenceAssets.venue.interior04,
  },
  {
    title: 'Buffet & Serving',
    text: 'Organised buffet arrangements with serving staff.',
    image: referenceAssets.packages.galleryWide,
  },
  {
    title: 'Event Support',
    text: 'Dedicated team for setup and smooth coordination.',
    image: referenceAssets.packages.galleryPortrait,
  },
] as const

export const homeCateringBand = {
  title: 'Food & Catering',
  body: 'Explore our food packages and full menu — from starters and mains to desserts. Final choices are made together when you visit us.',
  image: referenceAssets.venue.interior01,
  ctaHref: '/catering',
  ctaLabel: 'View food & menu',
} as const

export const homeGallerySection = {
  title: 'Gallery',
  previewCount: 12,
} as const

export const homeTestimonialsSection = {
  title: 'What Our Guests Say',
} as const

export const homeTestimonials = [
  {
    quote:
      'I really like the venue it’s very big n nice well cleaned n the service is also very good staff is great n the manager ayesha is very helpful n nice overall experience is really good',
    name: 'Gurpreet Kaur',
  },
  {
    quote:
      'The staff are the best available to assist and the environment is clean, clear communication to details, I will recommend it to friend and also used it again and again. Please keep it up All The Best',
    name: 'Abbey Akinola',
  },
  {
    quote: 'Absolutely stunning everything we wanted and more lovely staff and service. Loved Decor and Ambience.',
    name: 'Mona Lababide',
  },
  {
    quote:
      'Beautiful venue! I had my 50th birthday celebration there. Very bright lighting and all the pictures came out beautiful. We all had a good time and able to use the outside space as well. Weldone all the staff team.',
    name: 'Kemi Og',
  },
] as const

export const homeContactBand = {
  title: 'Your Occasion Our Creation~',
} as const