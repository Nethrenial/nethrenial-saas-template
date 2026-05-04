import { Resend } from 'resend'

interface SendEmailParams {
  to: string
  subject: string
  html: string
}

function getResend(): Resend {
  const config = useRuntimeConfig()
  const apiKey = config.resend.apiKey
  if (!apiKey) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Resend API key is not configured',
    })
  }
  return new Resend(apiKey)
}

function getFromAddress(): string {
  const config = useRuntimeConfig()
  const from = config.resend.from as string
  if (from) return from

  // Fallback: construct from the app URL (production only)
  const appUrl = config.public.appUrl as string
  const hostname = new URL(appUrl).hostname
  if (hostname !== 'localhost') {
    return `SaaS Template <noreply@${hostname}>`
  }

  // Dev fallback: use Resend's testing address
  return 'SaaS Template <onboarding@resend.dev>'
}

async function sendEmail(params: SendEmailParams): Promise<void> {
  const resend = getResend()

  const { error } = await resend.emails.send({
    from: getFromAddress(),
    to: params.to,
    subject: params.subject,
    html: params.html,
  })

  if (error) {
    console.error('Resend email error:', error)
    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to send email',
    })
  }
}

/**
 * Send email verification link to a newly registered user.
 */
export async function sendVerificationEmail(
  email: string,
  token: string,
  name?: string | null,
): Promise<void> {
  const config = useRuntimeConfig()
  const appUrl = config.public.appUrl as string
  const verificationUrl = `${appUrl}/verify-email?token=${encodeURIComponent(token)}`
  const displayName = name || email

  await sendEmail({
    to: email,
    subject: 'Verify your email address',
    html: `
      <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto;">
        <h2>Welcome, ${displayName}!</h2>
        <p>Please verify your email address to get started.</p>
        <a href="${verificationUrl}" style="display: inline-block; padding: 12px 24px; background: #6366f1; color: white; text-decoration: none; border-radius: 6px;">
          Verify Email
        </a>
        <p style="margin-top: 24px; color: #6b7280; font-size: 14px;">
          If you didn't create this account, you can safely ignore this email.
        </p>
      </div>
    `,
  })
}

/**
 * Send a notification when someone tries to sign up with an already-registered email.
 * Includes a magic link for instant sign-in (the Slack/Notion pattern).
 */
export async function sendExistingAccountEmail(
  email: string,
  magicLinkToken: string,
  name?: string | null,
): Promise<void> {
  const config = useRuntimeConfig()
  const appUrl = config.public.appUrl as string
  const magicLinkUrl = `${appUrl}/api/auth/magic-link/verify?token=${encodeURIComponent(magicLinkToken)}`
  const displayName = name || email

  await sendEmail({
    to: email,
    subject: 'Sign in to your existing account',
    html: `
      <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto;">
        <h2>You already have an account, ${displayName}!</h2>
        <p>Someone (hopefully you) tried to create a new account with this email address, but an account already exists.</p>
        <p>Click the button below to sign in instantly — no password needed.</p>
        <a href="${magicLinkUrl}" style="display: inline-block; padding: 12px 24px; background: #6366f1; color: white; text-decoration: none; border-radius: 6px;">
          Sign In Now
        </a>
        <p style="margin-top: 24px; color: #6b7280; font-size: 14px;">
          This link expires in 15 minutes. If you did not attempt to create an account, you can safely ignore this email.
        </p>
      </div>
    `,
  })
}

/**
 * Send a magic link for passwordless sign-in.
 */
export async function sendMagicLinkEmail(
  email: string,
  token: string,
): Promise<void> {
  const config = useRuntimeConfig()
  const appUrl = config.public.appUrl as string
  const magicLinkUrl = `${appUrl}/api/auth/magic-link/verify?token=${encodeURIComponent(token)}`

  await sendEmail({
    to: email,
    subject: 'Sign in to your account',
    html: `
      <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto;">
        <h2>Magic Link Sign-In</h2>
        <p>Click the button below to sign in to your account instantly.</p>
        <a href="${magicLinkUrl}" style="display: inline-block; padding: 12px 24px; background: #6366f1; color: white; text-decoration: none; border-radius: 6px;">
          Sign In
        </a>
        <p style="margin-top: 24px; color: #6b7280; font-size: 14px;">
          This link expires in 15 minutes. If you didn't request this, you can safely ignore this email.
        </p>
      </div>
    `,
  })
}
