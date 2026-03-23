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
  try {
    let query = supabase
      .from('products')
      .select('*')
      .eq('is_available', true)
      .order('created_at', { ascending: false })

    if (category && category !== 'all') {
      query = query.eq('category', category)
    }

    const { data, error } = await query
    if (error) {
      if (error.code === 'PGRST205' || error.code === '42P01') return []
      throw error
    }
    return (data ?? []) as Product[]
  } catch (err) {
    console.error('getProducts error:', err)
    return []
  }
}

export async function getFeaturedProducts(): Promise<Product[]> {
  try {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('is_available', true)
      .eq('is_featured', true)
      .order('created_at', { ascending: false })
      .limit(4)

    if (error) {
      if (error.code === 'PGRST205' || error.code === '42P01') return []
      throw error
    }
    return (data ?? []) as Product[]
  } catch (err) {
    console.error('getFeaturedProducts error:', err)
    return []
  }
}

export async function getProductBySlug(
  slug: string,
): Promise<ProductWithOptions | null> {
  try {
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
  } catch (err) {
    console.error('getProductBySlug error:', err)
    return null
  }
}

// ─── Gallery ─────────────────────────────────────────────────────────────────

export async function getGalleryImages(limit?: number): Promise<GalleryImage[]> {
  try {
    // Try sorting by display_order first
    let query = supabase
      .from('gallery_images')
      .select('*')
      .order('display_order', { ascending: true })

    if (limit) query = query.limit(limit)

    const { data, error } = await query

    if (error) {
      // If display_order doesn't exist, fallback to created_at
      if (error.code === '42703') {
        const { data: fallbackData, error: fallbackError } = await supabase
          .from('gallery_images')
          .select('*')
          .order('created_at', { ascending: false })
        
        if (fallbackError) {
          if (fallbackError.code === 'PGRST205' || fallbackError.code === '42P01') return []
          throw fallbackError
        }
        return (fallbackData ?? []) as GalleryImage[]
      }
      
      if (error.code === 'PGRST205' || error.code === '42P01') return []
      throw error
    }
    return (data ?? []) as GalleryImage[]
  } catch (err) {
    console.error('getGalleryImages error:', err)
    return []
  }
}

// ─── Specialists ─────────────────────────────────────────────────────────────

export async function getSpecialists(): Promise<Specialist[]> {
  try {
    const { data, error } = await supabase
      .from('specialists')
      .select('*')
      .order('display_order', { ascending: true })

    if (error) {
      // Fallback for display_order missing
      if (error.code === '42703') {
        const { data: fallbackData } = await supabase
          .from('specialists')
          .select('*')
          .order('created_at', { ascending: false })
        return (fallbackData ?? []) as Specialist[]
      }
      if (error.code === 'PGRST205' || error.code === '42P01') return []
      throw error
    }
    return (data ?? []) as Specialist[]
  } catch (err) {
    console.error('getSpecialists error:', err)
    return []
  }
}

// ─── Testimonials ─────────────────────────────────────────────────────────────

export async function getTestimonials(): Promise<Testimonial[]> {
  try {
    const { data, error } = await supabase
      .from('testimonials')
      .select('*')
      .eq('is_visible', true)
      .order('display_order', { ascending: true })

    if (error) {
      // Fallback for display_order missing
      if (error.code === '42703') {
        const { data: fallbackData } = await supabase
          .from('testimonials')
          .select('*')
          .eq('is_visible', true)
          .order('created_at', { ascending: false })
        return (fallbackData ?? []) as Testimonial[]
      }
      if (error.code === 'PGRST205' || error.code === '42P01') return []
      throw error
    }
    return (data ?? []) as Testimonial[]
  } catch (err) {
    console.error('getTestimonials error:', err)
    return []
  }
}

// ─── New fetch functions for Phase 2C ────────────────────────────────────────
import type { Service, FAQ, ServicePrice, LocationSettings } from '@/types'

export async function getServices(): Promise<Service[]> {
  try {
    const { data, error } = await supabase
      .from('services')
      .select('*')
      .eq('is_visible', true)
      .order('display_order', { ascending: true })
    if (error) {
      if (error.code === 'PGRST205') return []
      throw error
    }
    return (data ?? []) as Service[]
  } catch (err) {
    console.error('getServices error:', err)
    return []
  }
}

export async function getFAQs(category?: string): Promise<FAQ[]> {
  try {
    let query = supabase
      .from('faqs')
      .select('*')
      .eq('is_visible', true)
      .order('display_order', { ascending: true })
    if (category) query = query.eq('category', category)
    const { data, error } = await query
    if (error) {
      if (error.code === 'PGRST205') return []
      throw error
    }
    return (data ?? []) as FAQ[]
  } catch (err) {
    console.error('getFAQs error:', err)
    return []
  }
}

export async function getServicePrices(category?: string): Promise<ServicePrice[]> {
  try {
    let query = supabase
      .from('service_prices')
      .select('*')
      .eq('is_visible', true)
      .order('display_order', { ascending: true })
    if (category) query = query.eq('category', category)
    const { data, error } = await query
    if (error) {
      if (error.code === 'PGRST205') return [] // Table missing
      throw error
    }
    return (data ?? []) as ServicePrice[]
  } catch (err) {
    console.error('getServicePrices error:', err)
    return []
  }
}

export async function getLocationSettings(): Promise<LocationSettings | null> {
  const { data, error } = await supabase
    .from('location_settings')
    .select('*')
    .single()
  if (error) return null
  return data as LocationSettings
}
