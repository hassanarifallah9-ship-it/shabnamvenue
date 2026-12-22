export type GalleryCategory =
  | 'All'
  | 'Weddings'
  | 'Mehndi'
  | 'Receptions'
  | 'Venue'
  | 'Decorations'

export const galleryCategories: GalleryCategory[] = [
  'All',
  'Weddings',
  'Mehndi',
  'Receptions',
  'Venue',
  'Decorations',
]

export interface GalleryItem {
  id: string
  title: string
  category: Exclude<GalleryCategory, 'All'>
  webp: string
  jpg: string
  alt: string
}

/** Official Shabnam Venue photography from shabnamvenue.com */
export const galleryItems: GalleryItem[] = [
  {
    id: 'wedding-reception-01',
    title: 'Wedding reception hall',
    category: 'Weddings',
    webp: '/assets/images/weddings/wedding-reception-01.webp',
    jpg: '/assets/images/weddings/wedding-reception-01.jpg',
    alt: 'Wedding reception setup at Shabnam Venue',
  },
  {
    id: 'wedding-table-01',
    title: 'Wedding table styling',
    category: 'Weddings',
    webp: '/assets/images/weddings/wedding-table-01.webp',
    jpg: '/assets/images/weddings/wedding-table-01.jpg',
    alt: 'Decorated wedding table at Shabnam Venue',
  },
  {
    id: 'wedding-couple-01',
    title: 'Wedding celebration',
    category: 'Weddings',
    webp: '/assets/images/weddings/wedding-couple-01.webp',
    jpg: '/assets/images/weddings/wedding-couple-01.jpg',
    alt: 'Wedding celebration at Shabnam Venue',
  },
  {
    id: 'wedding-decor-01',
    title: 'Wedding décor',
    category: 'Weddings',
    webp: '/assets/images/weddings/wedding-decor-01.webp',
    jpg: '/assets/images/weddings/wedding-decor-01.jpg',
    alt: 'Wedding décor at Shabnam Venue',
  },
  {
    id: 'mehndi-celebration-01',
    title: 'Stage seating setup',
    category: 'Mehndi',
    webp: '/assets/images/events/mehndi-celebration-01.webp',
    jpg: '/assets/images/events/mehndi-celebration-01.jpg',
    alt: 'Decorated stage seating for celebrations at Shabnam Venue',
  },
  {
    id: 'celebration-01',
    title: 'Floral stage arch',
    category: 'Receptions',
    webp: '/assets/images/events/celebration-01.webp',
    jpg: '/assets/images/events/celebration-01.jpg',
    alt: 'Gold floral stage arch at Shabnam Venue',
  },
  {
    id: 'party-lights-01',
    title: 'Evening reception',
    category: 'Receptions',
    webp: '/assets/images/events/party-lights-01.webp',
    jpg: '/assets/images/events/party-lights-01.jpg',
    alt: 'Evening reception styling at Shabnam Venue',
  },
  {
    id: 'evening-event-01',
    title: 'Event arrangement',
    category: 'Receptions',
    webp: '/assets/images/events/evening-event-01.webp',
    jpg: '/assets/images/events/evening-event-01.jpg',
    alt: 'Event arrangement at Shabnam Venue',
  },
  {
    id: 'grand-hall-01',
    title: 'Grand Hall',
    category: 'Venue',
    webp: '/assets/images/venue/grand-hall-01.webp',
    jpg: '/assets/images/venue/grand-hall-01.jpg',
    alt: 'Shabnam Venue Grand Hall',
  },
  {
    id: 'grand-hall-02',
    title: 'Grand Hall view',
    category: 'Venue',
    webp: '/assets/images/venue/grand-hall-02.webp',
    jpg: '/assets/images/venue/grand-hall-02.jpg',
    alt: 'Another view of Shabnam Venue hall',
  },
  {
    id: 'event-space-01',
    title: 'Venue photo wall',
    category: 'Venue',
    webp: '/assets/images/venue/event-space-01.webp',
    jpg: '/assets/images/venue/event-space-01.jpg',
    alt: 'Shabnam Venue branded photo wall',
  },
  {
    id: 'reception-hall-01',
    title: 'Reception hall',
    category: 'Venue',
    webp: '/assets/images/venue/reception-hall-01.webp',
    jpg: '/assets/images/venue/reception-hall-01.jpg',
    alt: 'Reception hall at Shabnam Venue',
  },
  {
    id: 'gallery-outdoor-01',
    title: 'Outdoor / garden area',
    category: 'Venue',
    webp: '/assets/images/gallery/gallery-outdoor-01.webp',
    jpg: '/assets/images/gallery/gallery-outdoor-01.jpg',
    alt: 'Outdoor area at Shabnam Venue',
  },
  {
    id: 'floral-decor-01',
    title: 'Floral décor',
    category: 'Decorations',
    webp: '/assets/images/decorations/floral-decor-01.webp',
    jpg: '/assets/images/decorations/floral-decor-01.jpg',
    alt: 'Floral décor at Shabnam Venue',
  },
  {
    id: 'stage-decor-01',
    title: 'Stage décor',
    category: 'Decorations',
    webp: '/assets/images/decorations/stage-decor-01.webp',
    jpg: '/assets/images/decorations/stage-decor-01.jpg',
    alt: 'Stage décor at Shabnam Venue',
  },
  {
    id: 'table-centerpiece-01',
    title: 'Table centrepiece',
    category: 'Decorations',
    webp: '/assets/images/decorations/table-centerpiece-01.webp',
    jpg: '/assets/images/decorations/table-centerpiece-01.jpg',
    alt: 'Table centrepiece at Shabnam Venue',
  },
  {
    id: 'wedding-arch-01',
    title: 'Floral arch',
    category: 'Decorations',
    webp: '/assets/images/decorations/wedding-arch-01.webp',
    jpg: '/assets/images/decorations/wedding-arch-01.jpg',
    alt: 'Floral arch decoration at Shabnam Venue',
  },
  {
    id: 'gallery-hall-01',
    title: 'Hall overview',
    category: 'Venue',
    webp: '/assets/images/gallery/gallery-hall-01.webp',
    jpg: '/assets/images/gallery/gallery-hall-01.jpg',
    alt: 'Hall overview at Shabnam Venue',
  },
  {
    id: 'gallery-wedding-01',
    title: 'Venue branding wall',
    category: 'Weddings',
    webp: '/assets/images/gallery/gallery-wedding-01.webp',
    jpg: '/assets/images/gallery/gallery-wedding-01.jpg',
    alt: 'Shabnam Venue branding wall',
  },
  {
    id: 'gallery-table-01',
    title: 'Table styling',
    category: 'Receptions',
    webp: '/assets/images/gallery/gallery-table-01.webp',
    jpg: '/assets/images/gallery/gallery-table-01.jpg',
    alt: 'Styled tables at Shabnam Venue',
  },
  {
    id: 'gallery-stage-01',
    title: 'Ceremony stage',
    category: 'Decorations',
    webp: '/assets/images/gallery/gallery-stage-01.webp',
    jpg: '/assets/images/gallery/gallery-stage-01.jpg',
    alt: 'Ceremony stage at Shabnam Venue',
  },
  {
    id: 'gallery-decor-01',
    title: 'Venue décor detail',
    category: 'Decorations',
    webp: '/assets/images/gallery/gallery-decor-01.webp',
    jpg: '/assets/images/gallery/gallery-decor-01.jpg',
    alt: 'Décor detail at Shabnam Venue',
  },
  {
    id: 'gallery-event-01',
    title: 'Event setup',
    category: 'Receptions',
    webp: '/assets/images/gallery/gallery-event-01.webp',
    jpg: '/assets/images/gallery/gallery-event-01.jpg',
    alt: 'Event setup at Shabnam Venue',
  },
  {
    id: 'gallery-event-02',
    title: 'Celebration space',
    category: 'Weddings',
    webp: '/assets/images/gallery/gallery-event-02.webp',
    jpg: '/assets/images/gallery/gallery-event-02.jpg',
    alt: 'Celebration space at Shabnam Venue',
  },
  {
    id: 'gallery-event-03',
    title: 'Venue atmosphere',
    category: 'Venue',
    webp: '/assets/images/gallery/gallery-event-03.webp',
    jpg: '/assets/images/gallery/gallery-event-03.jpg',
    alt: 'Atmosphere at Shabnam Venue',
  },
]
