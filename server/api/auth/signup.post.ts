import { eq } from 'drizzle-orm'
import { db, schema } from '~/db'
import { signupSchema } from '~/lib/validators'
import { hashToken, generateToken } from '#server/utils/db'
import { sendVerificationEmail, sendExistingAccountEmail } from '#server/utils/email'

export default defineEventHandler(async (event) => {
  checkRateLimit(event, { maxRequests: 5, windowMs: 60_000 })

  const body = await readValidatedBody(event, signupSchema.parse)
  const lowerEmail = body.email.toLowerCase()

  // Check if email already exists
  const existingUser = await db.query.users.findFirst({
    where: eq(schema.users.email, lowerEmail),
  })

  if (existingUser) {
    // ── Existing user — prevent duplicate accounts ──
    // Always return success to prevent email enumeration.
    // Take appropriate backend action based on user state.

    if (!existingUser.emailVerified) {
      // ── Unverified user — resend verification email ──
      // This covers: email/password signup that never verified,
      // and edge cases where Google OAuth or magic-link user
      // exists but somehow unverified.
      const token = generateToken()
      const tokenHash = hashToken(token)

      await db.insert(schema.emailVerifications).values({
        userId: existingUser.id,
        tokenHash,
        expiresAt: new Date(Date.now() + 1000 * 60 * 60), // 1 hour
      })

      await sendVerificationEmail(lowerEmail, token, existingUser.name)
    } else {
      // ── Verified user — send "account exists" notification with magic link ──
      // Enterprise-grade pattern (used by Slack, Notion, etc.):
      // Send a notification email with a magic link for instant sign-in.
      // This handles ALL auth methods (password, Google OAuth, passkey, magic-link)
      // without revealing which method the user originally used.
      const magicToken = generateToken()
      const magicTokenHash = hashToken(magicToken)

      await db.insert(schema.magicLinks).values({
        email: lowerEmail,
        tokenHash: magicTokenHash,
        expiresAt: new Date(Date.now() + 1000 * 60 * 15), // 15 minutes
      })

      await sendExistingAccountEmail(lowerEmail, magicToken, existingUser.name)
    }

    return { success: true }
  }

  // ── New user — create account with email/password ──
  const hashedPassword = await hashPassword(body.password)

  const [user] = await db
    .insert(schema.users)
    .values({
      email: lowerEmail,
      hashedPassword,
      name: body.name ?? null,
    })
    .returning({ id: schema.users.id, email: schema.users.email })

  if (!user) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to create user',
    })
  }

  // Generate verification token
  const token = generateToken()
  const tokenHash = hashToken(token)

  await db.insert(schema.emailVerifications).values({
    userId: user.id,
    tokenHash,
    expiresAt: new Date(Date.now() + 1000 * 60 * 60), // 1 hour
  })

  // Send verification email
  await sendVerificationEmail(user.email, token, body.name)

  return { success: true }
})
