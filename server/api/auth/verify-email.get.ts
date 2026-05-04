import { eq, and } from 'drizzle-orm'
import { db, schema } from '~/db'
import { hashToken } from '#server/utils/db'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const token = query.token

  if (typeof token !== 'string' || token.length === 0) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Invalid verification token',
    })
  }

  const tokenHash = hashToken(token)

  // Find the verification record
  const verification = await db.query.emailVerifications.findFirst({
    where: eq(schema.emailVerifications.tokenHash, tokenHash),
  })

  if (!verification) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Invalid or expired verification link',
    })
  }

  if (verification.used) {
    throw createError({
      statusCode: 400,
      statusMessage: 'This verification link has already been used',
    })
  }

  if (new Date() > verification.expiresAt) {
    throw createError({
      statusCode: 400,
      statusMessage: 'This verification link has expired',
    })
  }

  // Mark token as used
  await db
    .update(schema.emailVerifications)
    .set({ used: true })
    .where(eq(schema.emailVerifications.id, verification.id))

  // Mark user as verified
  const [user] = await db
    .update(schema.users)
    .set({ emailVerified: new Date() })
    .where(
      and(
        eq(schema.users.id, verification.userId),
        // Only update if not already verified
      ),
    )
    .returning({
      id: schema.users.id,
      email: schema.users.email,
      name: schema.users.name,
      avatarUrl: schema.users.avatarUrl,
      emailVerified: schema.users.emailVerified,
    })

  if (!user) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to verify email',
    })
  }

  // Set the user session
  await setUserSession(event, {
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      avatarUrl: user.avatarUrl,
      emailVerified: user.emailVerified,
    },
    loggedInAt: Date.now(),
  })

  return sendRedirect(event, '/')
})
