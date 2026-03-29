import { render } from '@react-email/render'
import { emailType } from '@/types'
import { WelcomeEmail } from './templates/welcome-mail'
import { PasswordResetTemplate, VerifyEmailTemplate } from './templates'

export async function generateEmailTemplate({
  type,
  props,
}: {
  type: keyof typeof emailType
  props: Record<string, any>
}) {
  switch (type) {
    case emailType.WELCOME:
      return render(<WelcomeEmail name={props.name} />)

    case emailType.VERIFY_EMAIL:
      return render(<VerifyEmailTemplate firstName={props.firstName} token={props.token} />)

    case emailType.PASSWORD_RESET:
      return render(<PasswordResetTemplate firstName={props.firstName} token={props.token} />)

    default:
      throw new Error(`Unknown email type: ${type}`)
  }
}