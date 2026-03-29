import type { NextApiRequest, NextApiResponse } from 'next';
import { Resend } from 'resend';
import { sendEmailProps } from '@/types';
import { generateEmailTemplate } from './email-template';

const resend = new Resend(process.env.RESEND_API_KEY);

export async function sendEmail(props: sendEmailProps) {
  try {
    const html = await generateEmailTemplate({
      type: props.emailType,
      props: props.data,
    })

    const { data, error } = await resend.emails.send({
     from: `Lawluxe Nails <onboarding@resend.dev>`,
      to: props.to,
      subject: props.subject,
      html: html
    });

    if (error) {
      console.error("ERROR: ", error)
      return Response.json({ error }, { status: 500 });
    }

    console.log("DATA-SENT: ", data)
    return Response.json(data);
  } catch (error) {
    console.error("ERROR: ", error)
    return Response.json({ error }, { status: 500 });
  }
}