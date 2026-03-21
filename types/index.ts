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
  photo_url:     string
  display_order: number
  created_at:    string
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
