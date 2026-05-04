import { relations } from 'drizzle-orm'
import { users } from './schemas/users'
import { credentials } from './schemas/credentials'
import { magicLinks } from './schemas/magicLinks'
import { emailVerifications } from './schemas/emailVerifications'
import { oauthAccounts } from './schemas/oauthAccounts'
import { pendingOAuthLinks } from './schemas/pendingOAuthLinks'

// ── Relations ──────────────────────────────────────────────

export const usersRelations = relations(users, ({ many }) => ({
  credentials: many(credentials),
  oauthAccounts: many(oauthAccounts),
}))

export const credentialsRelations = relations(credentials, ({ one }) => ({
  user: one(users, {
    fields: [credentials.userId],
    references: [users.id],
  }),
}))

export const oauthAccountsRelations = relations(oauthAccounts, ({ one }) => ({
  user: one(users, {
    fields: [oauthAccounts.userId],
    references: [users.id],
  }),
}))

// ── Combined schema export ─────────────────────────────────

export {
  users,
  credentials,
  magicLinks,
  emailVerifications,
  oauthAccounts,
  pendingOAuthLinks,
}
