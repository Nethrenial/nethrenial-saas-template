import { eq } from 'drizzle-orm'
import { db, schema } from '~/db'
import type { H3Event } from 'h3'
import type { AuthenticatorTransportFuture } from '@simplewebauthn/types'

// In-memory challenge store (shared with register — upgrade to KV/Redis for production)
const challengeStore = new Map<string, string>()

export default defineWebAuthnAuthenticateEventHandler({
  async allowCredentials(_event, userName) {
    if (!userName) {
      // No userName provided — user will select from all their credentials
      return []
    }

    const lowerEmail = userName.toLowerCase()

    // Find user by email
    const user = await db.query.users.findFirst({
      where: eq(schema.users.email, lowerEmail),
    })

    if (!user) {
      throw createError({
        statusCode: 400,
        statusMessage: 'No account found with this email',
      })
    }

    // Return the user's registered credentials
    const creds = await db.query.credentials.findMany({
      where: eq(schema.credentials.userId, user.id),
    })

    if (creds.length === 0) {
      throw createError({
        statusCode: 400,
        statusMessage: 'No passkeys registered for this account',
      })
    }

    return creds.map((c) => ({ id: c.credentialId }))
  },

  async getCredential(_event, credentialId) {
    const credential = await db.query.credentials.findFirst({
      where: eq(schema.credentials.credentialId, credentialId),
    })

    if (!credential) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Credential not found',
      })
    }

    return {
      id: credential.credentialId,
      publicKey: credential.publicKey,
      counter: credential.counter,
      backedUp: credential.backedUp,
      transports: credential.transports
        ? (credential.transports.split(',') as AuthenticatorTransportFuture[])
        : undefined,
    }
  },

  async onSuccess(event, { credential, authenticationInfo }) {
    // Find the credential in DB
    const dbCredential = await db.query.credentials.findFirst({
      where: eq(schema.credentials.credentialId, credential.id),
    })

    if (!dbCredential) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Credential not found',
      })
    }

    // Update the counter
    await db
      .update(schema.credentials)
      .set({ counter: authenticationInfo.newCounter })
      .where(eq(schema.credentials.id, dbCredential.id))

    // Find the user
    const user = await db.query.users.findFirst({
      where: eq(schema.users.id, dbCredential.userId),
    })

    if (!user) {
      throw createError({
        statusCode: 404,
        statusMessage: 'User not found',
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
  },

  async storeChallenge(event: H3Event, challenge: string, attemptId: string) {
    challengeStore.set(`webauthn:auth:${attemptId}`, challenge)
  },

  async getChallenge(event: H3Event, attemptId: string) {
    const challenge = challengeStore.get(`webauthn:auth:${attemptId}`)
    challengeStore.delete(`webauthn:auth:${attemptId}`)

    if (!challenge) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Challenge expired or not found',
      })
    }

    return challenge
  },
})
