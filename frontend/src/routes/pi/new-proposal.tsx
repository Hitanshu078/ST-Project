import { Link, createFileRoute } from '@tanstack/react-router'
import { Loader2 } from 'lucide-react'
import { useNewProposal } from './-useNewProposal'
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

export const Route = createFileRoute('/pi/new-proposal')({
  component: PiNewProposalPage,
})

function PiNewProposalPage() {
  const { register, handleSubmit, onSubmit, errors, isLoading, isRedirecting } =
    useNewProposal()

  return (
    <main className="mx-auto w-full max-w-3xl space-y-4 px-4 py-8">
      <Link
        to="/pi"
        className="flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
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
              {errors.title && (
                <p className="text-sm text-destructive">
                  {errors.title.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <textarea
                id="description"
                rows={4}
                {...register('description')}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-xs placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ring-offset-background"
              />
              {errors.description && (
                <p className="text-sm text-destructive">
                  {errors.description.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="teamLead">Team Lead</Label>
              <Input id="teamLead" type="text" {...register('teamLead')} />
              {errors.teamLead && (
                <p className="text-sm text-destructive">
                  {errors.teamLead.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="teamMembers">Team Details</Label>
              <Input
                id="teamMembers"
                type="text"
                {...register('teamMembers')}
              />
              {errors.teamMembers && (
                <p className="text-sm text-destructive">
                  {errors.teamMembers.message}
                </p>
              )}
            </div>

            <Button
              type="submit"
              className="w-full shadow-lg"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {isRedirecting
                    ? 'Redirecting to Dashboard...'
                    : 'Submitting Proposal...'}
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
