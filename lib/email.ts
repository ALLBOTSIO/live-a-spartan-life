import 'server-only'

import { Resend } from 'resend'

import {
  emailParagraph,
  emailTextFooter,
  escapeHtml,
  renderEmailLayout,
} from '@/lib/email-layout'
import { env, isResendConfigured } from '@/lib/env'

/**
 * Transactional email.
 *
 * Each template supplies its copy; the branded shell (wordmark, card, CTA,
 * footer with unsubscribe) lives in lib/email-layout.ts. Names typed into a
 * form are escaped before they reach the HTML.
 */

let client: Resend | null = null

function getClient() {
  if (!isResendConfigured) return null
  if (!client) client = new Resend(env.RESEND_API_KEY)
  return client
}

type SendResult = { sent: boolean; reason?: string }

export async function sendStarterWelcome({
  email,
  firstName,
}: {
  email: string
  firstName?: string
}): Promise<SendResult> {
  const resend = getClient()
  if (!resend) return { sent: false, reason: 'resend-not-configured' }

  const greeting = firstName ? `${firstName} —` : 'Welcome —'
  const codeUrl = `${env.NEXT_PUBLIC_SITE_URL}/code`

  const { error } = await resend.emails.send({
    from: env.RESEND_FROM_EMAIL,
    to: email,
    subject: 'The Spartan Starter — Day 01',
    html: renderEmailLayout({
      preheader: 'Day 01 of your 7-day reset: Stand Up.',
      heading: 'Seven days. One clear reset.',
      bodyHtml: [
        emailParagraph(
          `${escapeHtml(greeting)} you are in. The Starter is a practical 7-day reset built around the five pillars. No extreme rules, no hype.`,
        ),
        emailParagraph(
          '<strong>Day 01 — Stand Up.</strong> Pick one daily movement standard you can keep this week without negotiating. Ten minutes counts. The point is that you do not renegotiate it tomorrow.',
        ),
        emailParagraph('The rest of the week arrives one day at a time. Read it, run it, and keep what works.'),
      ].join(''),
      cta: { href: codeUrl, label: 'Read the Code' },
    }),
    text: [
      'Seven days. One clear reset.',
      '',
      `${greeting} you are in. The Starter is a practical 7-day reset built around the five pillars. No extreme rules, no hype.`,
      '',
      'Day 01 — Stand Up. Pick one daily movement standard you can keep this week without negotiating. Ten minutes counts. The point is that you do not renegotiate it tomorrow.',
      '',
      'The rest of the week arrives one day at a time. Read it, run it, and keep what works.',
      '',
      `Read the Code: ${codeUrl}`,
      '',
      emailTextFooter(),
    ].join('\n'),
  })

  if (error) {
    console.error('[resend] starter welcome failed', { message: error.message })
    return { sent: false, reason: error.message }
  }
  return { sent: true }
}

export async function sendNewsletterWelcome({ email }: { email: string }): Promise<SendResult> {
  const resend = getClient()
  if (!resend) return { sent: false, reason: 'resend-not-configured' }

  const startUrl = `${env.NEXT_PUBLIC_SITE_URL}/start`

  const { error } = await resend.emails.send({
    from: env.RESEND_FROM_EMAIL,
    to: email,
    subject: 'Field Notes — you’re subscribed',
    html: renderEmailLayout({
      preheader: 'One useful note a week. Training, fuel, mind, money, brotherhood.',
      heading: 'Field notes, delivered.',
      bodyHtml: [
        emailParagraph('One useful note a week. Training, fuel, mind, money, brotherhood. No noise.'),
        emailParagraph(
          'If you have not run the 7-day reset yet, start there — it is free and it is the fastest way to get moving again.',
        ),
      ].join(''),
      cta: { href: startUrl, label: 'Get the Starter' },
    }),
    text: [
      'Field notes, delivered.',
      '',
      'One useful note a week. Training, fuel, mind, money, brotherhood. No noise.',
      '',
      'If you have not run the 7-day reset yet, start there — it is free and it is the fastest way to get moving again.',
      '',
      `Get the Starter: ${startUrl}`,
      '',
      emailTextFooter(),
    ].join('\n'),
  })

  if (error) {
    console.error('[resend] newsletter welcome failed', { message: error.message })
    return { sent: false, reason: error.message }
  }
  return { sent: true }
}

export async function sendBrotherhoodWelcome({
  email,
  firstName,
}: {
  email: string
  firstName?: string | null
}): Promise<SendResult> {
  const resend = getClient()
  if (!resend) return { sent: false, reason: 'resend-not-configured' }

  const greeting = firstName ? `${firstName} —` : 'Welcome —'
  const accountUrl = `${env.NEXT_PUBLIC_SITE_URL}/account`

  const { error } = await resend.emails.send({
    from: env.RESEND_FROM_EMAIL,
    to: email,
    subject: 'You’re in the Brotherhood',
    html: renderEmailLayout({
      preheader: 'Your membership is active. State one standard you are holding this week.',
      heading: 'Do not build alone.',
      bodyHtml: [
        emailParagraph(
          `${escapeHtml(greeting)} your membership is active. The first thing to do is the only thing that matters: state one standard you are holding this week.`,
        ),
        emailParagraph('Weekly accountability, the training and reset library, and the rooms are all open to you now.'),
      ].join(''),
      cta: { href: accountUrl, label: 'Open the Member Area' },
    }),
    text: [
      'Do not build alone.',
      '',
      `${greeting} your membership is active. The first thing to do is the only thing that matters: state one standard you are holding this week.`,
      '',
      'Weekly accountability, the training and reset library, and the rooms are all open to you now.',
      '',
      `Open the Member Area: ${accountUrl}`,
      '',
      emailTextFooter(),
    ].join('\n'),
  })

  if (error) {
    console.error('[resend] brotherhood welcome failed', { message: error.message })
    return { sent: false, reason: error.message }
  }
  return { sent: true }
}
