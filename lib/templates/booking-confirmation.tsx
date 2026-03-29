import { styles } from "./styles"

export function BookingConfirmationEmail({
  firstName,
  date,
  service,
}: {
  firstName: string
  date: string
  service: string
}) {
  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={styles.logo}>Lawluxe Nails</div>

        <h1 style={styles.heading}>Appointment Confirmed ✨</h1>

        <p style={styles.text}>
          Hi {firstName}, your appointment has been successfully booked.
        </p>

        <p style={styles.text}>
          <strong>Service:</strong> {service} <br />
          <strong>Date:</strong> {date}
        </p>

        <a href={`${process.env.NEXT_PUBLIC_APP_URL}/booking`} style={styles.button}>
          Manage Booking
        </a>

        <p style={styles.footer}>
          We look forward to giving you a luxury nail experience 💅
        </p>
      </div>
    </div>
  )
}