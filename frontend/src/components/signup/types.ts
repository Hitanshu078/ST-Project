import { z } from 'zod'
import { signupSchema } from './schema'

export type SignupFormValues = z.infer<typeof signupSchema>
