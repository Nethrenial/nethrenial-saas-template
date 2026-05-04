import { eq } from 'drizzle-orm'
import { db, schema } from '~/db'
import { signupSchema } from '~/lib/validators'
import { hashToken, generateToken } from '#server/utils/db'
import { sendVerificationEmail } from '#server/utils/email'

export default defineEventHandler(async (event) => {
  checkRateLimit(event, { maxRequests: 5, windowMs: 60_000 })

  const body = await readValidatedBody(event, signupSchema.parse)

  // Check if email already exists (prevent duplicate — but return success to avoid enumeration)
  const existingUser = await db.query.users.findFirst({
    where: eq(schema.users.email, body.email.toLowerCase()),
  })

  if (existingUser) {
    // Return success even if user exists — prevent email enumeration
    // If the user is unverified, we could resend the verification email
    if (!existingUser.emailVerified) {
      const token = generateToken()
      const tokenHash = hashToken(token)

      await db.insert(schema.emailVerifications).values({
        userId: existingUser.id,
        tokenHash,
        expiresAt: new Date(Date.now() + 1000 * 60 * 60), // 1 hour
      })

      await sendVerificationEmail(body.email, token, existingUser.name)
    }

    return { success: true }
  }

  // Hash the password
  const hashedPassword = await hashPassword(body.password)

  // Create the user
  const [user] = await db
    .insert(schema.users)
    .values({
      email: body.email.toLowerCase(),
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
