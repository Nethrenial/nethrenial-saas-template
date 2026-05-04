import { z } from 'zod'
import { eq, and } from 'drizzle-orm'
import { db, schema } from '~/db'
import type { H3Event } from 'h3'

// In-memory challenge store (single instance — upgrade to KV/Redis for production)
const challengeStore = new Map<string, string>()

export default defineWebAuthnRegisterEventHandler({
  async validateUser(userBody, event) {
    // Passkeys are account-linked — user must already be authenticated
    const session = await getUserSession(event)

    if (!session.user?.email) {
      throw createError({
        statusCode: 401,
        statusMessage: 'You must be signed in to register a passkey',
      })
    }

    // Validate the userName matches the session email
    const parsed = z
      .object({
        userName: z.string().email(),
      })
      .parse(userBody)

    if (parsed.userName.toLowerCase() !== session.user.email.toLowerCase()) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Email does not match current session',
      })
    }

    return parsed
  },

  async onSuccess(event, { credential }) {
    const session = await requireUserSession(event)

    // Find the authenticated user
    const user = await db.query.users.findFirst({
      where: eq(schema.users.id, session.user.id),
    })

    if (!user) {
      throw createError({
        statusCode: 404,
        statusMessage: 'User not found',
      })
    }

    // Store the credential
    await db.insert(schema.credentials).values({
      userId: user.id,
      credentialId: credential.id,
      publicKey: credential.publicKey,
      counter: credential.counter,
      backedUp: credential.backedUp,
      transports: credential.transports?.join(',') ?? '',
    })
  },

  async storeChallenge(event: H3Event, challenge: string, attemptId: string) {
    challengeStore.set(`webauthn:register:${attemptId}`, challenge)
  },

  async getChallenge(event: H3Event, attemptId: string) {
    const challenge = challengeStore.get(`webauthn:register:${attemptId}`)
    challengeStore.delete(`webauthn:register:${attemptId}`)

    if (!challenge) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Challenge expired or not found',
      })
    }

    return challenge
  },
})
