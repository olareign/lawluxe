// app/api/seed/services/route.ts — development only
import { createServerSupabaseClient } from '@/lib/supabase-server'
import { getServerSession }           from 'next-auth'
import { adminAuthOptions }           from '@/lib/auth-admin'

const SERVICES = [
  {
    name:           'Manicure',
    description:    'A luxurious manicure treatment tailored to your style.\n\nIncludes nail shaping, cuticle care, hand exfoliation, and your choice of colour — from classic polish to long-lasting gel.',
    duration:       '45 mins',
    starting_price: 800000, // ₦8,000 in kobo
    icon:           'scissors',
    is_visible:     true,
    display_order:  1,
  },
  {
    name:           'Pedicure',
    description:    'A relaxing, full-service pedicure experience for beautifully pampered feet.\n\nIncludes a warm foot soak, nail shaping, cuticle treatment, callus removal, foot massage, and your colour of choice.',
    duration:       '60 mins',
    starting_price: 1000000, // ₦10,000
    icon:           'scissors',
    is_visible:     true,
    display_order:  2,
  },
  {
    name:           'Wig Revamp',
    description:    'Breathe new life into your favourite wig with our expert revamp service.\n\nIncludes deep wash, detangling, conditioning treatment, blow-dry, and styling to your preference.',
    duration:       '90 mins',
    starting_price: 1500000, // ₦15,000
    icon:           'scissors',
    is_visible:     true,
    display_order:  3,
  },
  {
    name:           'Wigging',
    description:    'Professional wig installation for a flawless, natural look.\n\nIncludes hairline preparation, lace customisation, glue or tape installation, styling, and edge laying for a seamless finish.',
    duration:       '2 hours',
    starting_price: 2000000, // ₦20,000
    icon:           'scissors',
    is_visible:     true,
    display_order:  4,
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
      .from('services')
      .upsert(SERVICES, { onConflict: 'name' })
      .select()

    if (error) {
      console.error('[seed/services]', error.message)
      return Response.json({ error: error.message }, { status: 500 })
    }

    return Response.json({ ok: true, inserted: data?.length ?? 0 })
  } catch (err) {
    console.error('[seed/services] unexpected error:', err)
    return Response.json({ error: (err as Error).message }, { status: 500 })
  }
}
