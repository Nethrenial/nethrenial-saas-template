import { eq } from 'drizzle-orm'
import { db, schema } from '~/db'
import { addPasswordSchema } from '~/lib/validators'

export default defineEventHandler(async (event) => {
  // Require authenticated session
  const session = await requireUserSession(event)

  const { password } = await readValidatedBody(event, addPasswordSchema.parse)

  // Fetch current user from DB
  const user = await db.query.users.findFirst({
    where: eq(schema.users.id, session.user.id),
  })

  if (!user) {
    throw createError({
      statusCode: 404,
      statusMessage: 'User not found',
    })
  }

  // Only allow adding password if user doesn't already have one
  if (user.hashedPassword) {
    throw createError({
      statusCode: 409,
      statusMessage: 'You already have a password set',
    })
  }

  // Hash and set the password
  const hashedPassword = await hashPassword(password)

  await db
    .update(schema.users)
    .set({ hashedPassword })
    .where(eq(schema.users.id, user.id))

  return { success: true }
})
