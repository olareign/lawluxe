import { styles } from "./styles"

export function OrderConfirmationEmail({
  firstName,
  orderId,
}: {
  firstName: string
  orderId: string
}) {
  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={styles.logo}>Lawluxe Nails</div>

        <h1 style={styles.heading}>Order Confirmed 🎉</h1>

        <p style={styles.text}>
          Hi {firstName}, your order has been received and is being processed.
        </p>

        <p style={styles.text}>
          <strong>Order ID:</strong> {orderId}
        </p>

        <a href={`${process.env.NEXT_PUBLIC_APP_URL}/orders`} style={styles.button}>
          Track Order
        </a>

        <p style={styles.footer}>
          Thank you for choosing Lawluxe Nails 💖
        </p>
      </div>
    </div>
  )
}