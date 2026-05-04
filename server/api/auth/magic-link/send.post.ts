import { magicLinkSendSchema } from '~/lib/validators'
import { db, schema } from '~/db'
import { hashToken, generateToken } from '#server/utils/db'
import { sendMagicLinkEmail } from '#server/utils/email'

export default defineEventHandler(async (event) => {
  checkRateLimit(event, { maxRequests: 3, windowMs: 60_000 })

  const { email } = await readValidatedBody(event, magicLinkSendSchema.parse)
  const lowerEmail = email.toLowerCase()

  // Generate a random token
  const token = generateToken()
  const tokenHash = hashToken(token)

  // Store the hashed token
  await db.insert(schema.magicLinks).values({
    email: lowerEmail,
    tokenHash,
    expiresAt: new Date(Date.now() + 1000 * 60 * 15), // 15 minutes
  })

  // Send the magic link email
  await sendMagicLinkEmail(lowerEmail, token)

  // Always return success to prevent email enumeration
  return { success: true }
})
