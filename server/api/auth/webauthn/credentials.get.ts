import { eq } from 'drizzle-orm'
import { db, schema } from '~/db'

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)

  const credentials = await db.query.credentials.findMany({
    where: eq(schema.credentials.userId, session.user.id),
    columns: {
      id: true,
      credentialId: true,
      backedUp: true,
      createdAt: true,
    },
    orderBy: (creds, { desc }) => [desc(creds.createdAt)],
  })

  return credentials
})
