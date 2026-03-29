import { useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { uploadProposal } from '@/lib/api/pi'

export const proposalSchema = z.object({
  title: z.string().min(2, 'Project title is required.'),
  description: z.string().min(2, 'Description is required.'),
  teamLead: z.string().min(2, 'Team lead is required.'),
  teamMembers: z.string().min(1, 'Team details are required.'),
})

export type ProposalFormValues = z.infer<typeof proposalSchema>

export function useNewProposal() {
  const navigate = useNavigate()
  const [isRedirecting, setIsRedirecting] = useState(false)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ProposalFormValues>({
    resolver: zodResolver(proposalSchema),
    defaultValues: {
      title: '',
      description: '',
      teamLead: '',
      teamMembers: '',
    },
  })

  const isLoading = isSubmitting || isRedirecting

  const onSubmit = async (values: ProposalFormValues) => {
    try {
      const response = await uploadProposal({
        title: values.title,
        abstractText: values.description,
      })
      toast.success(response.message)
      reset()

      setIsRedirecting(true)
      setTimeout(() => {
        navigate({ to: '/pi' })
      }, 1500)
    } catch (error: any) {
      toast.error(error.message)
    }
  }

  return { register, handleSubmit, onSubmit, errors, isLoading, isRedirecting }
}
