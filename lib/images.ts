// lib/images.ts
// Default fallback images used before admin uploads real content.
// All images are from Unsplash (free to use, no API key required).
// Replace src values here OR via the admin panel in Phase 4.

export const IMAGES = {
  // Hero section
  hero: 'https://images.unsplash.com/photo-1604654894610-df63bc536371?w=800&q=80&auto=format&fit=crop',

  // About section — collage (two overlapping images)
  aboutBack:  'https://images.unsplash.com/photo-1604902396830-aca29e19b067?w=800&q=80&auto=format&fit=crop',
  aboutFront: 'https://images.unsplash.com/photo-1604654894610-df63bc536371?w=800&q=80&auto=format&fit=crop',

  // Price guide category thumbnails
  manicureThumb: 'https://images.unsplash.com/photo-1604902396830-aca29e19b067?w=200&q=80&auto=format&fit=crop',
  pedicureThumb: 'https://images.unsplash.com/photo-1519014816548-bf5fe059798b?w=200&q=80&auto=format&fit=crop',

  // Gallery teaser — single large photo
  galleryTeaser: 'https://images.unsplash.com/photo-1604902396830-aca29e19b067?w=900&q=80&auto=format&fit=crop',

  // Specialist placeholder headshots (used when no specialist is in DB)
  specialists: [
    'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=400&q=80&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=400&q=80&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=400&q=80&auto=format&fit=crop',
  ],
} as const
