import { eq } from 'drizzle-orm'
import { db, schema } from '~/db'
import { hashToken } from '#server/utils/db'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const token = query.token

  if (typeof token !== 'string' || token.length === 0) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Invalid magic link',
    })
  }

  const tokenHash = hashToken(token)

  // Find the magic link record
  const link = await db.query.magicLinks.findFirst({
    where: eq(schema.magicLinks.tokenHash, tokenHash),
  })

  if (!link) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Invalid or expired magic link',
    })
  }

  if (link.used) {
    throw createError({
      statusCode: 400,
      statusMessage: 'This magic link has already been used',
    })
  }

  if (new Date() > link.expiresAt) {
    throw createError({
      statusCode: 400,
      statusMessage: 'This magic link has expired',
    })
  }

  // Mark token as used
  await db
    .update(schema.magicLinks)
    .set({ used: true })
    .where(eq(schema.magicLinks.id, link.id))

  // Find or create the user
  let user = await db.query.users.findFirst({
    where: eq(schema.users.email, link.email),
  })

  if (!user) {
    // Create a new user (email is auto-verified with magic link)
    const [newUser] = await db
      .insert(schema.users)
      .values({
        email: link.email,
        emailVerified: new Date(),
      })
      .returning()

    user = newUser
  } else if (!user.emailVerified) {
    // Auto-verify via magic link
    await db
      .update(schema.users)
      .set({ emailVerified: new Date() })
      .where(eq(schema.users.id, user.id))

    user = {
      ...user,
      emailVerified: new Date(),
    }
  }

  if (!user) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to sign in',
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
