import { Resend } from 'resend'
import type { sendEmailProps } from '@/types'
import { generateEmailTemplate } from './email-template'

const resend = new Resend(process.env.RESEND_API_KEY)

/**
 * Send a transactional email via Resend.
 * Throws on failure — callers that want fire-and-forget should wrap in .catch().
 */
export async function sendEmail(props: sendEmailProps): Promise<{ id: string }> {
  const html = await generateEmailTemplate({
    type:  props.emailType,
    props: props.data,
  })

  const { data, error } = await resend.emails.send({
    from:    'Lawluxe Nails <onboarding@resend.dev>',
    to:      props.to,
    subject: props.subject,
    html,
  })

  if (error || !data) {
    console.error('[email] send error:', error)
    throw new Error(error?.message ?? 'Failed to send email')
  }

  return { id: data.id }
}

export async function sendPasswordResetEmail(email: string, name: string, token: string) {
  return sendEmail({
    to:        email,
    subject:   'Reset your password',
    emailType: 'PASSWORD_RESET',
    data:      { firstName: name, token },
  })
}

export async function sendAdminPasswordResetEmail(email: string, token: string) {
  return sendEmail({
    to:        email,
    subject:   'Reset your admin password — Lawluxe Nails',
    emailType: 'PASSWORD_RESET',
    data:      { firstName: 'Admin', token, resetPath: '/admin/reset-password' },
  })
}

export async function sendVerificationEmail(email: string, name: string, token: string) {
  return sendEmail({
    to:        email,
    subject:   'Verify your email',
    emailType: 'VERIFY_EMAIL',
    data:      { firstName: name, token },
  })
}
