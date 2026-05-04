import { eq } from 'drizzle-orm'
import { db, schema } from '~/db'
import { loginSchema } from '~/lib/validators'

export default defineEventHandler(async (event) => {
  checkRateLimit(event, { maxRequests: 5, windowMs: 60_000 })

  const { email, password } = await readValidatedBody(event, loginSchema.parse)

  const lowerEmail = email.toLowerCase()

  // Find user by email
  const user = await db.query.users.findFirst({
    where: eq(schema.users.email, lowerEmail),
  })

  // Use generic error to prevent email enumeration
  if (!user || !user.hashedPassword) {
    throw createError({
      statusCode: 401,
      statusMessage: 'Invalid email or password',
    })
  }

  // Verify password
  const valid = await verifyPassword(user.hashedPassword, password)
  if (!valid) {
    throw createError({
      statusCode: 401,
      statusMessage: 'Invalid email or password',
    })
  }

  // Check if email is verified
  if (!user.emailVerified) {
    throw createError({
      statusCode: 403,
      statusMessage: 'Please verify your email address before signing in',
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

  return { success: true }
})
