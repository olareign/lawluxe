// lib/validation.ts
// Shared Zod schemas for admin-managed resources.
// Zod strips unknown keys by default, which also protects against mass assignment.
import { z } from 'zod'

export const productSchema = z.object({
  name:         z.string().min(1, 'Name is required').max(200),
  slug:         z.string().min(1, 'Slug is required').max(200).regex(/^[a-z0-9-]+$/, 'Slug must be lowercase letters, numbers, and hyphens'),
  description:  z.string().max(5000).nullable().optional(),
  category:     z.enum(['press-on', 'kit', 'custom', 'service']),
  base_price:   z.number().int().nonnegative('Price must be zero or positive'),
  images:       z.array(z.string().url()).max(10).optional(),
  is_available: z.boolean().optional(),
  is_featured:  z.boolean().optional(),
})

export const testimonialSchema = z.object({
  customer_name: z.string().min(1, 'Customer name is required').max(120),
  location:      z.string().max(120).nullable().optional(),
  quote:         z.string().min(1, 'Quote is required').max(2000),
  avatar_url:    z.string().url().nullable().optional(),
  is_visible:    z.boolean().optional(),
  display_order: z.number().int().nonnegative().optional(),
})

export const galleryImageSchema = z.object({
  cloudinary_url:       z.string().url('A valid image URL is required'),
  cloudinary_public_id: z.string().max(300).nullable().optional(),
  caption:              z.string().max(300).nullable().optional(),
  display_order:        z.number().int().nonnegative().optional(),
})

export const specialistSchema = z.object({
  name:          z.string().min(1, 'Name is required').max(120),
  role:          z.string().min(1, 'Role is required').max(120),
  bio:           z.string().max(2000).nullable().optional(),
  avatar_url:    z.string().url().nullable().optional(),
  photo_url:     z.string().url().nullable().optional(),
  display_order: z.number().int().nonnegative().optional(),
})

export const serviceSchema = z.object({
  name:           z.string().min(1, 'Name is required').max(200),
  description:    z.string().min(1, 'Description is required').max(5000),
  duration:       z.string().max(60).nullable().optional(),
  starting_price: z.number().int().nonnegative().nullable().optional(),
  image_url:      z.string().url().nullable().optional(),
  icon:           z.string().max(60).optional(),
  is_visible:     z.boolean().optional(),
  display_order:  z.number().int().nonnegative().optional(),
})

export const servicePriceSchema = z.object({
  category:      z.string().min(1, 'Category is required').max(120),
  name:          z.string().min(1, 'Name is required').max(200),
  price:         z.number().int().nonnegative('Price must be zero or positive'),
  description:   z.string().max(5000).nullable().optional(),
  duration:      z.string().max(60).nullable().optional(),
  is_visible:    z.boolean().optional(),
  display_order: z.number().int().nonnegative().optional(),
})

export const faqSchema = z.object({
  question:      z.string().min(1, 'Question is required').max(500),
  answer:        z.string().min(1, 'Answer is required').max(5000),
  category:      z.string().min(1).max(120).optional(),
  is_visible:    z.boolean().optional(),
  display_order: z.number().int().nonnegative().optional(),
})

export const slotSchema = z.object({
  date:         z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD'),
  start_time:   z.string().regex(/^\d{2}:\d{2}(:\d{2})?$/, 'Start time must be HH:MM'),
  end_time:     z.string().regex(/^\d{2}:\d{2}(:\d{2})?$/, 'End time must be HH:MM'),
  is_available: z.boolean().optional(),
  service_type: z.string().max(60).nullable().optional(),
})

// POST /api/slots accepts a single slot or a bulk array
export const slotInsertSchema = z.union([slotSchema, z.array(slotSchema).min(1).max(200)])

export const locationSchema = z.object({
  business_name:         z.string().min(1).max(200),
  address_line1:         z.string().min(1).max(300),
  address_line2:         z.string().max(300).nullable(),
  city:                  z.string().min(1).max(120),
  state:                 z.string().min(1).max(120),
  country:               z.string().min(1).max(120),
  phone:                 z.string().min(7).max(30),
  whatsapp:              z.string().min(7).max(30),
  email:                 z.string().email().nullable(),
  google_maps_embed_url: z.string().url().nullable(),
  opening_hours:         z.array(z.object({ day: z.string().min(1).max(20), hours: z.string().min(1).max(60) })).max(7),
}).partial()

/**
 * Parse a request body against a schema.
 * Returns { data } on success or { response } (a ready 400) on failure.
 */
export async function parseBody<T extends z.ZodTypeAny>(
  req: Request,
  schema: T,
): Promise<{ data: z.infer<T>; response?: never } | { data?: never; response: Response }> {
  const body = await req.json().catch(() => null)
  if (body === null) {
    return { response: Response.json({ error: 'Invalid request body.' }, { status: 400 }) }
  }
  const parsed = schema.safeParse(body)
  if (!parsed.success) {
    const message = parsed.error.issues[0]?.message ?? 'Invalid fields.'
    return { response: Response.json({ error: message }, { status: 400 }) }
  }
  return { data: parsed.data }
}
