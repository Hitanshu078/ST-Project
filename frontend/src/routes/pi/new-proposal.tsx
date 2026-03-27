import { useState } from 'react'
import { Link, createFileRoute, useNavigate } from '@tanstack/react-router'
import { toast } from 'sonner'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Loader2 } from 'lucide-react'

import { uploadProposal } from '@/lib/api/pi'

const proposalSchema = z.object({
  title: z.string().min(2, 'Project title is required.'),
  description: z.string().min(2, 'Description is required.'),
  teamLead: z.string().min(2, 'Team lead is required.'),
  teamMembers: z.string().min(1, 'Team details are required.'),
})

type ProposalFormValues = z.infer<typeof proposalSchema>

export const Route = createFileRoute('/pi/new-proposal')({
  component: PiNewProposalPage,
})

function PiNewProposalPage() {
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
      
      // Start redirecting state to keep spinner visible
      setIsRedirecting(true)
      
      // Navigate back to dashboard after a short delay
      setTimeout(() => {
        navigate({ to: '/pi' })
      }, 1500)
      
    } catch (error: any) {
      toast.error(error.message)
    }
  }

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-8 space-y-4">
      <Link 
        to="/pi" 
        className="text-sm font-medium text-muted-foreground hover:text-primary flex items-center gap-2 transition-colors"
      >
        <span className="text-lg">←</span> Back to Dashboard
      </Link>
      <Card>
        <CardHeader>
          <CardTitle>New Project Proposal</CardTitle>
          <CardDescription>
            Submit basic project details for workflow routing.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
            <div className="space-y-2">
              <Label htmlFor="title">Project Title</Label>
              <Input id="title" type="text" {...register('title')} />
              {errors.title ? (
                <p className="text-sm text-destructive">
                  {errors.title.message}
                </p>
              ) : null}
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <textarea
                id="description"
                rows={4}
                {...register('description')}
                className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring w-full rounded-md border px-3 py-2 text-sm shadow-xs focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
              />
              {errors.description ? (
                <p className="text-sm text-destructive">
                  {errors.description.message}
                </p>
              ) : null}
            </div>

            <div className="space-y-2">
              <Label htmlFor="teamLead">Team Lead</Label>
              <Input id="teamLead" type="text" {...register('teamLead')} />
              {errors.teamLead ? (
                <p className="text-sm text-destructive">
                  {errors.teamLead.message}
                </p>
              ) : null}
            </div>

            <div className="space-y-2">
              <Label htmlFor="teamMembers">Team Details</Label>
              <Input
                id="teamMembers"
                type="text"
                {...register('teamMembers')}
              />
              {errors.teamMembers ? (
                <p className="text-sm text-destructive">
                  {errors.teamMembers.message}
                </p>
              ) : null}
            </div>

            <Button type="submit" className="w-full shadow-lg" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {isRedirecting ? 'Redirecting to Dashboard...' : 'Submitting Proposal...'}
                </>
              ) : (
                'Submit Proposal'
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </main>
  )
}
