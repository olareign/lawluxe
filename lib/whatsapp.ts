import type { CartItem } from '@/types'

interface OrderSummary {
  items:         CartItem[]
  totalPrice:    number
  customerName:  string
  customerPhone: string
  orderNumber:   string
}

export function buildWhatsAppURL(order: OrderSummary): string {
  const number = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER

  const itemLines = order.items
    .map((item) => {
      const optionStr = Object.entries(item.selectedOptions)
        .map(([key, val]) => `${key}: ${val}`)
        .join(' | ')
      const line = `• ${item.quantity}x ${item.product.name}`
      return optionStr ? `${line}\n  → ${optionStr}` : line
    })
    .join('\n\n')

  const message = [
    `Hello Lawluxe Nails! 💅`,
    ``,
    `I'd like to place an order:`,
    ``,
    itemLines,
    ``,
    `Subtotal: ₦${order.totalPrice.toLocaleString()}`,
    ``,
    `Customer Name: ${order.customerName}`,
    `Phone: ${order.customerPhone}`,
    ``,
    `Order ID: ${order.orderNumber}`,
  ].join('\n')

  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`
}
