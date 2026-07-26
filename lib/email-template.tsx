import { render } from '@react-email/render'
import { emailType } from '@/types'
import { WelcomeEmail } from './templates/welcome-mail'
import {
  PasswordResetTemplate,
  VerifyEmailTemplate,
  BookingConfirmationEmail,
  OrderConfirmationEmail,
} from './templates'

export async function generateEmailTemplate({
  type,
  props,
}: {
  type: keyof typeof emailType
  props: Record<string, string | number | boolean>
}) {
  switch (type) {
    case emailType.WELCOME:
      return render(<WelcomeEmail name={props.name as string} />)

    case emailType.VERIFY_EMAIL:
      return render(<VerifyEmailTemplate firstName={props.firstName as string} token={props.token as string} />)

    case emailType.PASSWORD_RESET:
      return render(<PasswordResetTemplate firstName={props.firstName as string} token={props.token as string} resetPath={props.resetPath as string | undefined} />)

    case emailType.BOOKING_CONFIRMATION:
      return render(
        <BookingConfirmationEmail
          firstName={props.firstName as string}
          service={props.service as string}
          date={props.date as string}
        />
      )

    case emailType.ORDER_CONFIRMATION:
      return render(
        <OrderConfirmationEmail
          firstName={props.firstName as string}
          orderId={props.orderId as string}
        />
      )

    default:
      throw new Error(`Unknown email type: ${type}`)
  }
}