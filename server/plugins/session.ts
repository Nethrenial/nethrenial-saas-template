import { eq } from 'drizzle-orm'
import { db, schema } from '~/db'

export default defineNitroPlugin(() => {
  // Hydrate full user data when session is fetched
  sessionHooks.hook('fetch', async (session, event) => {
    if (!session.user?.id) {
      return
    }

    // Verify user still exists and get latest data
    const user = await db.query.users.findFirst({
      where: eq(schema.users.id, session.user.id),
    })

    if (!user) {
      // User no longer exists — clear session
      await clearUserSession(event)
      throw createError({
        statusCode: 401,
        statusMessage: 'User account not found',
      })
    }

    // Update session with latest user data
    session.user = {
      id: user.id,
      email: user.email,
      name: user.name,
      avatarUrl: user.avatarUrl,
      emailVerified: user.emailVerified,
    }
  })

  // Optional: log session clears
  sessionHooks.hook('clear', async (session) => {
    if (session.user?.id) {
      console.log(`User ${session.user.id} logged out`)
    }
  })
})
