import 'server-only'

import { env } from '@/lib/env'
import { site } from '@/lib/content/site'

/**
 * Branded email shell for every message Live a Spartan Life sends through Resend.
 *
 * Templates supply their own copy; this module owns the frame (preheader,
 * wordmark, card, CTA button, footer). Email-client rules: tables for layout,
 * inline styles only, no CSS variables, no flex/grid, no SVG, no web fonts
 * (Anton does not load in mail clients, so headlines use a bold system stack).
 *
 * Brand rules carried over from app/globals.css: hard corners (zero radius)
 * and no shadows. Every user-supplied value goes through escapeHtml().
 */

export const EMAIL_BRAND = {
  name: site.name,
  domain: 'liveaspartanlife.com',
  supportEmail: 'hello@liveaspartanlife.com',
  colors: {
    /** --color-red. White text on it is 6.6:1. */
    primary: '#B22222',
    primaryText: '#ffffff',
    text: '#1f2937',
    muted: '#6b7280',
    bg: '#f4f5f7',
    card: '#ffffff',
    border: '#e5e7eb',
  },
} as const

const C = EMAIL_BRAND.colors
const FONT = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif"

const siteUrl = () => env.NEXT_PUBLIC_SITE_URL.replace(/\/+$/, '')

const HTML_ESCAPES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
  '`': '&#96;',
}

/** Escapes a value for HTML text or a quoted attribute. null/undefined render as ''. */
export function escapeHtml(value: unknown): string {
  if (value === null || value === undefined) return ''
  return String(value).replace(/[&<>"'`]/g, (ch) => HTML_ESCAPES[ch] ?? ch)
}

export type EmailCta = { href: string; label: string }

export type EmailLayoutOptions = {
  /** One-line inbox preview, hidden in the body. Plain text. */
  preheader: string
  /** Plain text; escaped here. */
  heading: string
  /** Pre-escaped HTML for the card body. */
  bodyHtml: string
  /** The single primary call to action. */
  cta?: EmailCta
}

/** Paragraph of body copy. `html` must already be escaped. */
export function emailParagraph(html: string): string {
  return `<p style="margin:0 0 16px;font-family:${FONT};font-size:16px;line-height:1.6;color:${C.text};">${html}</p>`
}

/** Bulletproof button: table > td bgcolor > a, with an MSO padding fallback. Hard corners. */
export function emailButton(cta: EmailCta): string {
  return `<table role="presentation" border="0" cellpadding="0" cellspacing="0" style="margin:24px 0 8px;border-collapse:separate;">
  <tr>
    <td align="center" bgcolor="${C.primary}" style="background-color:${C.primary};">
      <!--[if mso]><table role="presentation" border="0" cellpadding="0" cellspacing="0"><tr><td style="padding:14px 24px;"><![endif]-->
      <a href="${escapeHtml(cta.href)}" target="_blank" style="display:inline-block;padding:14px 24px;font-family:${FONT};font-size:16px;font-weight:bold;line-height:20px;color:${C.primaryText};text-decoration:none;border:1px solid ${C.primary};mso-padding-alt:0;">${escapeHtml(cta.label)}</a>
      <!--[if mso]></td></tr></table><![endif]-->
    </td>
  </tr>
</table>`
}

function footer(): string {
  const url = siteUrl()
  const line = `margin:0 0 6px;font-family:${FONT};font-size:12px;line-height:1.5;color:${C.muted};`
  const link = `color:${C.muted};text-decoration:underline;`
  return [
    `<p style="${line}"><strong>${escapeHtml(EMAIL_BRAND.name)}</strong> &middot; <a href="${escapeHtml(url)}" target="_blank" style="${link}">${EMAIL_BRAND.domain}</a></p>`,
    `<p style="${line}">You are getting this because you asked for it at ${EMAIL_BRAND.domain}. <a href="${escapeHtml(url)}/unsubscribe" target="_blank" style="${link}">Unsubscribe</a>.</p>`,
    `<p style="${line}">Questions? <a href="mailto:${EMAIL_BRAND.supportEmail}" style="${link}">${EMAIL_BRAND.supportEmail}</a></p>`,
    `<p style="${line}">&copy; ${new Date().getFullYear()} ${escapeHtml(EMAIL_BRAND.name)}. All rights reserved.</p>`,
  ].join('\n          ')
}

/** Wraps template content in the Live a Spartan Life email shell. */
export function renderEmailLayout(opts: EmailLayoutOptions): string {
  const url = siteUrl()
  return `<!DOCTYPE html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="X-UA-Compatible" content="IE=edge">
  <meta name="x-apple-disable-message-reformatting">
  <title>${escapeHtml(opts.heading)} - ${escapeHtml(EMAIL_BRAND.name)}</title>
  <style>
    @media only screen and (max-width: 620px) {
      .email-card-pad { padding: 24px !important; }
      .email-outer-pad { padding: 12px !important; }
    }
  </style>
</head>
<body style="margin:0;padding:0;background-color:${C.bg};">
  <div style="display:none;font-size:1px;line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden;mso-hide:all;">${escapeHtml(opts.preheader)}&#8199;&#65279;&#847;&#8199;&#65279;&#847;&#8199;&#65279;&#847;</div>
  <table role="presentation" width="100%" border="0" cellpadding="0" cellspacing="0" bgcolor="${C.bg}" style="background-color:${C.bg};">
    <tr>
      <td align="center" class="email-outer-pad" style="padding:24px 16px;">
        <!--[if mso]><table role="presentation" width="600" border="0" cellpadding="0" cellspacing="0"><tr><td><![endif]-->
        <table role="presentation" width="100%" border="0" cellpadding="0" cellspacing="0" style="max-width:600px;">
          <tr>
            <td align="left" style="padding:24px;font-family:${FONT};font-size:20px;line-height:1.2;font-weight:bold;">
              <a href="${escapeHtml(url)}" target="_blank" style="color:${C.primary};text-decoration:none;"><span style="color:${C.primary};">&#9670;</span>&nbsp;${escapeHtml(EMAIL_BRAND.name)}</a>
            </td>
          </tr>
          <tr>
            <td style="background-color:${C.card};border:1px solid ${C.border};border-top:4px solid ${C.primary};">
              <table role="presentation" width="100%" border="0" cellpadding="0" cellspacing="0">
                <tr>
                  <td class="email-card-pad" style="padding:32px;font-family:${FONT};font-size:16px;line-height:1.6;color:${C.text};">
                    <h1 style="margin:0 0 16px;font-family:${FONT};font-size:22px;line-height:1.3;font-weight:bold;color:${C.text};">${escapeHtml(opts.heading)}</h1>
                    ${opts.bodyHtml}
                    ${opts.cta ? emailButton(opts.cta) : ''}
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td align="center" style="padding:24px 16px 8px;">
          ${footer()}
            </td>
          </tr>
        </table>
        <!--[if mso]></td></tr></table><![endif]-->
      </td>
    </tr>
  </table>
</body>
</html>`
}

/** Plain-text footer mirroring the HTML footer. */
export function emailTextFooter(): string {
  const url = siteUrl()
  return [
    '--',
    `${EMAIL_BRAND.name} · ${url}`,
    `You are getting this because you asked for it at ${EMAIL_BRAND.domain}. Unsubscribe: ${url}/unsubscribe`,
    `Questions? ${EMAIL_BRAND.supportEmail}`,
    `© ${new Date().getFullYear()} ${EMAIL_BRAND.name}. All rights reserved.`,
  ].join('\n')
}
