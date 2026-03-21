import { createClient } from '@supabase/supabase-js'
import type {
  Product,
  ProductWithOptions,
  GalleryImage,
  Specialist,
  Testimonial,
} from '@/types'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseKey)

// ─── Products ────────────────────────────────────────────────────────────────

export async function getProducts(category?: string): Promise<Product[]> {
  let query = supabase
    .from('products')
    .select('*')
    .eq('is_available', true)
    .order('created_at', { ascending: false })

  if (category && category !== 'all') {
    query = query.eq('category', category)
  }

  const { data, error } = await query
  if (error) throw error
  return (data ?? []) as Product[]
}

export async function getFeaturedProducts(): Promise<Product[]> {
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .eq('is_available', true)
    .eq('is_featured', true)
    .order('created_at', { ascending: false })
    .limit(4)

  if (error) throw error
  return (data ?? []) as Product[]
}

export async function getProductBySlug(
  slug: string,
): Promise<ProductWithOptions | null> {
  const { data: product, error } = await supabase
    .from('products')
    .select('*')
    .eq('slug', slug)
    .eq('is_available', true)
    .single()

  if (error || !product) return null

  const { data: options } = await supabase
    .from('customisation_options')
    .select('*')
    .eq('product_id', product.id)

  return { ...(product as Product), options: options ?? [] }
}

// ─── Gallery ─────────────────────────────────────────────────────────────────

export async function getGalleryImages(limit?: number): Promise<GalleryImage[]> {
  let query = supabase
    .from('gallery_images')
    .select('*')
    .order('display_order', { ascending: true })

  if (limit) query = query.limit(limit)

  const { data, error } = await query
  if (error) throw error
  return (data ?? []) as GalleryImage[]
}

// ─── Specialists ─────────────────────────────────────────────────────────────

export async function getSpecialists(): Promise<Specialist[]> {
  const { data, error } = await supabase
    .from('specialists')
    .select('*')
    .order('display_order', { ascending: true })

  if (error) throw error
  return (data ?? []) as Specialist[]
}

// ─── Testimonials ─────────────────────────────────────────────────────────────

export async function getTestimonials(): Promise<Testimonial[]> {
  const { data, error } = await supabase
    .from('testimonials')
    .select('*')
    .eq('is_visible', true)
    .order('display_order', { ascending: true })

  if (error) throw error
  return (data ?? []) as Testimonial[]
}
