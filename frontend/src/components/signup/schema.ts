import { z } from 'zod'
import { ROLE_OPTIONS } from '@/auth/types'

export const signupSchema = z
  .object({
    name: z.string().min(1, 'Name is required.'),
    email: z
      .string()
      .email('Please enter a valid email.')
      .refine(
        (email) => {
          const domain = email.split('@')[1]
          return domain && domain.includes('.')
        },
        { message: 'Please enter a valid email with a proper domain.' },
      ),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters.')
      .refine((pw) => /[A-Z]/.test(pw), {
        message: 'Password must contain at least one uppercase letter.',
      })
      .refine((pw) => /[a-z]/.test(pw), {
        message: 'Password must contain at least one lowercase letter.',
      })
      .refine((pw) => /[0-9]/.test(pw), {
        message: 'Password must contain at least one number.',
      })
      .refine((pw) => /[^A-Za-z0-9]/.test(pw), {
        message: 'Password must contain at least one special character.',
      }),
    role: z.enum(ROLE_OPTIONS),
    expertiseArea: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    if (
      data.role === 'PEC' &&
      (!data.expertiseArea || data.expertiseArea.trim() === '')
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Expertise Area is required for PEC members.',
        path: ['expertiseArea'],
      })
    }
  })
