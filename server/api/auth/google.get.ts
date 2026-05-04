import { eq, and } from 'drizzle-orm'
import { db, schema } from '~/db'
import { hashToken, generateToken } from '#server/utils/db'

export default defineOAuthGoogleEventHandler({
  config: {
    clientId: useRuntimeConfig().oauth.google.clientId,
    clientSecret: useRuntimeConfig().oauth.google.clientSecret,
    redirectURL: useRuntimeConfig().oauth.google.redirectUrl || undefined,
  },

  async onSuccess(event, { user: googleUser, tokens }) {
    const email = googleUser.email.toLowerCase()

    // 1. Check if this Google account is already linked
    const existingOAuth = await db.query.oauthAccounts.findFirst({
      where: and(
        eq(schema.oauthAccounts.provider, 'google'),
        eq(schema.oauthAccounts.providerAccountId, googleUser.sub),
      ),
    })

    if (existingOAuth) {
      // Already linked — fetch the user and set session
      const user = await db.query.users.findFirst({
        where: eq(schema.users.id, existingOAuth.userId),
      })

      if (user) {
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
      }
    }

    // 2. Check if a user with this email exists
    const existingUser = await db.query.users.findFirst({
      where: eq(schema.users.email, email),
    })

    if (existingUser) {
      // User exists but Google is not linked — prompt to link accounts
      const token = generateToken()
      const tokenHash = hashToken(token)

      await db.insert(schema.pendingOAuthLinks).values({
        tokenHash,
        email,
        provider: 'google',
        providerAccountId: googleUser.sub,
        profileData: {
          name: googleUser.name ?? null,
          avatarUrl: googleUser.picture ?? null,
        },
        expiresAt: new Date(Date.now() + 1000 * 60 * 10), // 10 minutes
      })

      return sendRedirect(
        event,
        `/link-account?token=${encodeURIComponent(token)}`,
      )
    }

    // 3. New user — create account and link Google
    const [newUser] = await db
      .insert(schema.users)
      .values({
        email,
        name: googleUser.name,
        avatarUrl: googleUser.picture,
        emailVerified: new Date(), // Google-verified
      })
      .returning({
        id: schema.users.id,
        email: schema.users.email,
        name: schema.users.name,
        avatarUrl: schema.users.avatarUrl,
        emailVerified: schema.users.emailVerified,
      })

    if (!newUser) {
      throw createError({
        statusCode: 500,
        statusMessage: 'Failed to create user',
      })
    }

    // Link the Google account
    await db.insert(schema.oauthAccounts).values({
      userId: newUser.id,
      provider: 'google',
      providerAccountId: googleUser.sub,
    })

    await setUserSession(event, {
      user: {
        id: newUser.id,
        email: newUser.email,
        name: newUser.name,
        avatarUrl: newUser.avatarUrl,
        emailVerified: newUser.emailVerified,
      },
      loggedInAt: Date.now(),
    })

    return sendRedirect(event, '/')
  },

  onError(event, error) {
    console.error('Google OAuth error:', error)
    return sendRedirect(event, '/login?error=oauth')
  },
})
