import { z } from 'zod'

/**
 * Password rules:
 * - Minimum 8 characters
 * - At least 1 uppercase letter
 * - At least 1 lowercase letter
 * - At least 1 number
 * - At least 1 special character
 */
const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
  .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
  .regex(/[0-9]/, 'Password must contain at least one number')
  .regex(/[^A-Za-z0-9]/, 'Password must contain at least one special character')

export const signupSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: passwordSchema,
  name: z.string().max(100, 'Name must be 100 characters or less').optional(),
})

export const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
})

export const magicLinkSendSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
})

export const addPasswordSchema = z.object({
  password: passwordSchema,
})

export const linkAccountSchema = z.object({
  token: z.string().min(1, 'Token is required'),
})

export type SignupInput = z.infer<typeof signupSchema>
export type LoginInput = z.infer<typeof loginSchema>
export type MagicLinkSendInput = z.infer<typeof magicLinkSendSchema>
export type AddPasswordInput = z.infer<typeof addPasswordSchema>
export type LinkAccountInput = z.infer<typeof linkAccountSchema>
