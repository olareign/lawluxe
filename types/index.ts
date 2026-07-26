// types/index.ts

export interface Product {
  id:           string
  name:         string
  slug:         string
  description:  string | null
  category:     'press-on' | 'kit' | 'custom' | 'service'
  base_price:   number
  images:       string[]
  is_available: boolean
  is_featured:  boolean
  created_at:   string
}

export interface CustomisationOption {
  id:             string
  product_id:     string
  option_type:    'size' | 'shape' | 'colour' | 'length'
  label:          string
  price_modifier: number
}

export interface ProductWithOptions extends Product {
  options: CustomisationOption[]
}

export interface CartItem {
  product:         Product
  selectedOptions: Record<string, string>
  quantity:        number
  unitPrice:       number
}

export interface OrderPayload {
  customer_name:  string
  customer_phone: string
  items:          CartItem[]
  total_price:    number
}

export interface Order {
  id:             string
  order_number:   string
  customer_name:  string
  customer_phone: string
  items:          CartItem[]
  total_price:    number
  status:         'pending' | 'confirmed' | 'completed' | 'cancelled'
  notes:          string | null
  created_at:     string
}

export interface Slot {
  id:           string
  date:         string
  start_time:   string
  end_time:     string
  is_available: boolean
  service_type: string | null
}

export interface Booking {
  id:                string
  booking_reference: string
  customer_id:       string
  customer_name:     string
  customer_phone:    string
  service_type:      'manicure' | 'pedicure' | 'wig_revamp' | 'wigging'
  slot_id:           string
  status:            'pending' | 'confirmed' | 'completed' | 'cancelled'
  notes:             string | null
  created_at:        string
  slots: {
    date:       string
    start_time: string
    end_time:   string
  }
}

export interface GalleryImage {
  id:                  string
  cloudinary_url:      string
  cloudinary_public_id: string | null
  caption:             string | null
  display_order:       number
  created_at:          string
}

export interface Specialist {
  id:            string
  name:          string
  role:          string
  bio:           string | null
  avatar_url:    string | null
  photo_url:     string
  display_order: number
  created_at:    string
}

export interface User {
  id:    string
  email: string
  name:  string
  role:  'admin' | 'customer'
}

declare module 'next-auth' {
  interface Session {
    user: User
  }
}

export interface Testimonial {
  id:            string
  customer_name: string
  location:      string | null
  quote:         string
  avatar_url:    string | null
  is_visible:    boolean
  display_order: number
  created_at:    string
}

export interface Customer {
  id:         string
  name:       string
  email:      string
  created_at: string
}

// ─── New types for Phase 2C ───────────────────────────────────────────────────

export interface Service {
  id:             string
  name:           string
  description:    string
  duration:       string | null
  starting_price: number | null
  image_url:      string | null
  icon:           string
  is_visible:     boolean
  display_order:  number
  created_at:     string
}

export interface FAQ {
  id:            string
  question:      string
  answer:        string
  category:      string
  is_visible:    boolean
  display_order: number
  created_at:    string
}

export interface ServicePrice {
  id:            string
  category:      string
  name:          string
  price:         number
  description:   string | null
  duration:      string | null
  is_visible:    boolean
  display_order: number
  created_at:    string
}

export interface OpeningHour {
  day:   string
  hours: string
}

export interface LocationSettings {
  id:                    string
  business_name:         string
  address_line1:         string
  address_line2:         string | null
  city:                  string
  state:                 string
  country:               string
  phone:                 string
  whatsapp:              string
  email:                 string | null
  google_maps_embed_url: string | null
  opening_hours:         OpeningHour[]
  created_at:            string
}

export interface sendEmailProps {
  to: string
  subject: string
  emailType: keyof typeof emailType,
  data: Record<string, string | number | boolean>
}

export interface EmailTemplateProps {
  type: keyof typeof emailType | string,
  data: Record<string, unknown>,
  props: Record<string, unknown>
}

export const emailType = {
  WELCOME: 'WELCOME',
  VERIFY_EMAIL: 'VERIFY_EMAIL',
  PASSWORD_RESET: 'PASSWORD_RESET',
  BOOKING_CONFIRMATION: 'BOOKING_CONFIRMATION',
  ORDER_CONFIRMATION: 'ORDER_CONFIRMATION',
} as const

