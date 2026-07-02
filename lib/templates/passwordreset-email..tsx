import { styles } from "./styles"

export function PasswordResetTemplate({
  firstName,
  token,
  resetPath = '/reset-password',
}: {
  firstName: string
  token: string
  resetPath?: string
}) {
  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={styles.logo}>Lawluxe Nails</div>

        <h1 style={styles.heading}>Reset Your Password</h1>

        <p style={styles.text}>
          Hi {firstName}, we received a request to reset your password.
        </p>

        <a
          href={`${process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'}${resetPath}?token=${token}`}
          style={styles.button}
        >
          Reset Password
        </a>

        <p style={styles.text}>
          If you didn’t request this, please ignore this email.
        </p>

        <p style={styles.footer}>
          Your security is important to us.
        </p>
      </div>
    </div>
  )
}