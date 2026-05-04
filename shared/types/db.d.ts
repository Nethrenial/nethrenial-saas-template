import type { InferSelect, InferInsert } from 'drizzle-orm'
import type { schema } from '~/db'

// Users
export type SelectUser = InferSelect<typeof schema.users>
export type InsertUser = InferInsert<typeof schema.users>

// Credentials (WebAuthn)
export type SelectCredential = InferSelect<typeof schema.credentials>
export type InsertCredential = InferInsert<typeof schema.credentials>

// Magic Links
export type SelectMagicLink = InferSelect<typeof schema.magicLinks>
export type InsertMagicLink = InferInsert<typeof schema.magicLinks>

// Email Verifications
export type SelectEmailVerification = InferSelect<typeof schema.emailVerifications>
export type InsertEmailVerification = InferInsert<typeof schema.emailVerifications>

// OAuth Accounts
export type SelectOAuthAccount = InferSelect<typeof schema.oauthAccounts>
export type InsertOAuthAccount = InferInsert<typeof schema.oauthAccounts>

// Pending OAuth Links
export type SelectPendingOAuthLink = InferSelect<typeof schema.pendingOAuthLinks>
export type InsertPendingOAuthLink = InferInsert<typeof schema.pendingOAuthLinks>
