// app/api/seed/pricing/route.ts — development only
import { createServerSupabaseClient } from '@/lib/supabase-server'
import { getServerSession }           from 'next-auth'
import { adminAuthOptions }           from '@/lib/auth-admin'

const PRICING = [
  // Manicure
  {
    category:      'Manicure',
    name:          'Basic Gel Manicure',
    description:   'Classic gel colour application with nail shaping and cuticle care. Long-lasting shine up to 3 weeks.',
    price:         800000,  // ₦8,000
    duration:      '45 mins',
    is_visible:    true,
    display_order: 1,
  },
  {
    category:      'Manicure',
    name:          'Gel Extensions',
    description:   'Full set of gel nail extensions built to your preferred length and shape. Includes base colour.',
    price:         1500000, // ₦15,000
    duration:      '90 mins',
    is_visible:    true,
    display_order: 2,
  },
  {
    category:      'Manicure',
    name:          'Press-on Application',
    description:   'Professional application of press-on nails for an instant glam look. Long-lasting bond.',
    price:         1200000, // ₦12,000
    duration:      '30 mins',
    is_visible:    true,
    display_order: 3,
  },
  {
    category:      'Manicure',
    name:          'Nail Art (per nail)',
    description:   'Custom hand-painted nail art designs. Price applies per nail — minimum 5 nails.',
    price:         50000,   // ₦500
    duration:      null,
    is_visible:    true,
    display_order: 4,
  },
  // Pedicure
  {
    category:      'Pedicure',
    name:          'Basic Spa Pedicure',
    description:   'Relaxing spa pedicure with foot soak, nail care, and classic polish. Perfect weekly treat.',
    price:         1000000, // ₦10,000
    duration:      '60 mins',
    is_visible:    true,
    display_order: 5,
  },
  {
    category:      'Pedicure',
    name:          'Gel Pedicure',
    description:   'Full spa pedicure with long-lasting gel colour application. Chip-free for up to 3 weeks.',
    price:         1400000, // ₦14,000
    duration:      '75 mins',
    is_visible:    true,
    display_order: 6,
  },
  // Wig Revamp
  {
    category:      'Wig Revamp',
    name:          'Wash & Style',
    description:   'Deep cleanse, condition, and blow-dry with your preferred styling.',
    price:         1500000, // ₦15,000
    duration:      '90 mins',
    is_visible:    true,
    display_order: 7,
  },
  {
    category:      'Wig Revamp',
    name:          'Colour Treatment',
    description:   'Professional colour treatment to restore vibrancy or change your wig colour. Includes deep conditioning.',
    price:         2500000, // ₦25,000
    duration:      '2 hours',
    is_visible:    true,
    display_order: 8,
  },
  // Wigging
  {
    category:      'Wigging',
    name:          'Full Install (Lace Front)',
    description:   'Complete lace front wig installation with hairline preparation, glue application, and edge laying.',
    price:         2000000, // ₦20,000
    duration:      '2 hours',
    is_visible:    true,
    display_order: 9,
  },
  {
    category:      'Wigging',
    name:          'Closure Install',
    description:   'Closure wig installation with sew-in method. Includes styling and edge laying for a natural finish.',
    price:         1500000, // ₦15,000
    duration:      '90 mins',
    is_visible:    true,
    display_order: 10,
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
      .from('service_prices')
      .upsert(PRICING, { onConflict: 'name' })
      .select()

    if (error) {
      console.error('[seed/pricing]', error.message)
      return Response.json({ error: error.message }, { status: 500 })
    }

    return Response.json({ ok: true, inserted: data?.length ?? 0 })
  } catch (err) {
    console.error('[seed/pricing] unexpected error:', err)
    return Response.json({ error: (err as Error).message }, { status: 500 })
  }
}
