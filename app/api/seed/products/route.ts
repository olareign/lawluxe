// app/api/seed/products/route.ts — development only
import { createServerSupabaseClient } from '@/lib/supabase-server'
import { getServerSession }           from 'next-auth'
import { adminAuthOptions }           from '@/lib/auth-admin'

const PRODUCTS = [
  // Press-ons
  {
    name:         'Nude French Tips Set',
    slug:         'nude-french-tips-set',
    description:  'A timeless classic — clean nude base with crisp French tips. Includes 24 press-on nails in a range of sizes to fit every hand perfectly.\n\nMade from durable ABS material with a glossy finish. Lasts up to 2 weeks with proper application.',
    category:     'press-on',
    base_price:   550000, // ₦5,500
    images:       [],
    is_available: true,
    is_featured:  false,
  },
  {
    name:         'Glitter Glam Set',
    slug:         'glitter-glam-set',
    description:  'Turn heads with this show-stopping glitter set. Multi-dimensional sparkle in a rich champagne gold tone.\n\nPerfect for events, parties, or any time you want to shine. 24 press-ons included.',
    category:     'press-on',
    base_price:   600000, // ₦6,000
    images:       [],
    is_available: true,
    is_featured:  true,
  },
  {
    name:         'Midnight Chrome Set',
    slug:         'midnight-chrome-set',
    description:  'Sleek, bold, and totally on-trend. Deep black base with a stunning chrome mirror finish that catches every light.\n\n24 press-ons in mixed sizes. Includes nail prep kit.',
    category:     'press-on',
    base_price:   650000, // ₦6,500
    images:       [],
    is_available: true,
    is_featured:  false,
  },
  {
    name:         'Classic Red Set',
    slug:         'classic-red-set',
    description:  'The nail look that never goes out of style. Rich, vibrant red in a gel-finish formula that looks freshly done every day.\n\n24 press-ons included. Available in short and medium lengths.',
    category:     'press-on',
    base_price:   500000, // ₦5,000
    images:       [],
    is_available: true,
    is_featured:  false,
  },
  // Kits
  {
    name:         'DIY Starter Kit',
    slug:         'diy-starter-kit',
    description:  'Everything you need to apply and maintain press-on nails at home like a pro.\n\nIncludes: nail prep solution, dual-sided nail file, cuticle pusher, adhesive tabs (60 pack), mini nail glue, and a step-by-step guide.',
    category:     'kit',
    base_price:   1200000, // ₦12,000
    images:       [],
    is_available: true,
    is_featured:  false,
  },
  {
    name:         'Nail Care Essentials',
    slug:         'nail-care-essentials',
    description:  'A curated kit of professional-grade nail care tools for healthy, beautiful nails.\n\nIncludes: cuticle oil, strengthening base coat, nail file set, buffer block, and cuticle remover cream.',
    category:     'kit',
    base_price:   950000, // ₦9,500
    images:       [],
    is_available: true,
    is_featured:  false,
  },
  // Custom
  {
    name:         'Custom Press-On Set (10 nails)',
    slug:         'custom-press-on-set',
    description:  'Have your dream nails made to order.\n\nChoose your shape, length, colour, and nail art design. Each set is hand-crafted by our nail artists and shipped ready to apply.\n\nPlease book a consultation before ordering so we can understand your vision.',
    category:     'custom',
    base_price:   800000, // ₦8,000
    images:       [],
    is_available: true,
    is_featured:  false,
  },
  {
    name:         'Bridal Nail Set',
    slug:         'bridal-nail-set',
    description:  'Your special day deserves special nails. Our Bridal Set is fully custom-designed around your wedding theme, colours, and dress.\n\nIncludes a complimentary design consultation, 20 hand-crafted press-ons with intricate detailing, and a touch-up kit.\n\nOrder at least 2 weeks before your event.',
    category:     'custom',
    base_price:   1800000, // ₦18,000
    images:       [],
    is_available: true,
    is_featured:  true,
  },
]

export async function POST() {
  if (process.env.NODE_ENV === 'production') {
    return Response.json({ error: 'Not found' }, { status: 404 })
  }

  const session = await getServerSession(adminAuthOptions)
  if (!session || session.user.role !== 'admin') {
    return Response.json({ error: 'Unauthorised' }, { status: 401 })
  }

  const supabase = createServerSupabaseClient()

  try {
    const { data, error } = await supabase
      .from('products')
      .upsert(PRODUCTS, { onConflict: 'slug' })
      .select()

    if (error) {
      console.error('[seed/products]', error.message)
      return Response.json({ error: error.message }, { status: 500 })
    }

    return Response.json({ ok: true, inserted: data?.length ?? 0 })
  } catch (err) {
    console.error('[seed/products] unexpected error:', err)
    return Response.json({ error: (err as Error).message }, { status: 500 })
  }
}
