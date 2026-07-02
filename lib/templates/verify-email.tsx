import { styles } from "./styles"

export function VerifyEmailTemplate({
  firstName,
  token,
}: {
  firstName: string
  token: string
}) {
  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={styles.logo}>Lawluxe Nails</div>

        <h1 style={styles.heading}>Verify Your Email</h1>

        <p style={styles.text}>
          Hi {firstName}, please confirm your email address to activate your account and start booking premium nail services.
        </p>

        <a
          href={`${process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'}/api/verify-email?token=${token}`}
          style={styles.button}
        >
          Verify Email
        </a>

        <p style={styles.text}>
          This link expires in 24 hours.
        </p>

        <p style={styles.footer}>
          If you didn’t create an account, you can ignore this email.
        </p>
      </div>
    </div>
  )
}