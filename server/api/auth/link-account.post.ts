import { eq } from 'drizzle-orm'
import { db, schema } from '~/db'
import { linkAccountSchema } from '~/lib/validators'
import { hashToken } from '#server/utils/db'

export default defineEventHandler(async (event) => {
  const { token } = await readValidatedBody(event, linkAccountSchema.parse)

  const tokenHash = hashToken(token)

  // Find the pending link
  const pending = await db.query.pendingOAuthLinks.findFirst({
    where: eq(schema.pendingOAuthLinks.tokenHash, tokenHash),
  })

  if (!pending) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Invalid or expired linking request',
    })
  }

  if (pending.used) {
    throw createError({
      statusCode: 400,
      statusMessage: 'This linking request has already been used',
    })
  }

  if (new Date() > pending.expiresAt) {
    throw createError({
      statusCode: 400,
      statusMessage: 'This linking request has expired',
    })
  }

  // Mark as used
  await db
    .update(schema.pendingOAuthLinks)
    .set({ used: true })
    .where(eq(schema.pendingOAuthLinks.id, pending.id))

  // Find the existing user by email
  const user = await db.query.users.findFirst({
    where: eq(schema.users.email, pending.email),
  })

  if (!user) {
    throw createError({
      statusCode: 400,
      statusMessage: 'User account not found',
    })
  }

  // Link the OAuth account
  await db.insert(schema.oauthAccounts).values({
    userId: user.id,
    provider: pending.provider,
    providerAccountId: pending.providerAccountId,
  })

  // Optionally update profile data from Google
  if (pending.profileData.name && !user.name) {
    await db
      .update(schema.users)
      .set({ name: pending.profileData.name })
      .where(eq(schema.users.id, user.id))
  }

  if (pending.profileData.avatarUrl && !user.avatarUrl) {
    await db
      .update(schema.users)
      .set({ avatarUrl: pending.profileData.avatarUrl })
      .where(eq(schema.users.id, user.id))
  }

  // Set the user session
  await setUserSession(event, {
    user: {
      id: user.id,
      email: user.email,
      name: pending.profileData.name ?? user.name,
      avatarUrl: pending.profileData.avatarUrl ?? user.avatarUrl,
      emailVerified: user.emailVerified,
    },
    loggedInAt: Date.now(),
  })

  return { success: true }
})
