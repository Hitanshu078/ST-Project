import { Link, createFileRoute } from '@tanstack/react-router'
import { useMemo, useState, useEffect } from 'react'
import { viewProposals } from '@/lib/api/pi'
import type { ProposalData } from '@/lib/api/DTO/PI/viewProposals/ProposalData'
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

export const Route = createFileRoute('/pi/')({
  component: PiDashboardPage,
})

function PiDashboardPage() {
  const [searchQuery, setSearchQuery] = useState('')

  const currentProjects = [
    {
      id: 'cp-1',
      title: 'AI Early Detection Pilot',
      status: 'In Progress',
    },
    {
      id: 'cp-2',
      title: 'Maternal Health Risk Insights',
      status: 'Active',
    },
  ]

  const [realProposals, setRealProposals] = useState<ProposalData[]>([])
  const [loadingProposals, setLoadingProposals] = useState(true)

  useEffect(() => {
    viewProposals()
      .then((res) => {
        setRealProposals(res.proposals)
        setLoadingProposals(false)
      })
      .catch((err) => {
        console.error('Failed to load proposals', err)
        setLoadingProposals(false)
      })
  }, [])

  const datasets = [
    {
      id: 'ds-1',
      name: 'Clinical Encounters 2024',
      source: 'Hospital Records',
    },
    {
      id: 'ds-2',
      name: 'Regional Lab Reports',
      source: 'Diagnostics Network',
    },
    {
      id: 'ds-3',
      name: 'Public Health Cohort',
      source: 'Survey Program',
    },
  ]

  const filteredDatasets = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase()
    if (!normalizedQuery) {
      return datasets
    }

    return datasets.filter(
      (dataset) =>
        dataset.name.toLowerCase().includes(normalizedQuery) ||
        dataset.source.toLowerCase().includes(normalizedQuery),
    )
  }, [datasets, searchQuery])

  return (
    <main className="mx-auto w-full max-w-5xl space-y-6 px-4 py-8">
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Current Projects</CardTitle>
            <CardDescription>Active projects and their status.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {currentProjects.map((project) => (
              <div key={project.id} className="rounded-md border p-3">
                <p className="text-sm font-medium">{project.title}</p>
                <p className="text-xs text-muted-foreground">
                  {project.status}
                </p>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Pending Proposals</CardTitle>
            <CardDescription>
              Submitted proposals awaiting workflow updates.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {loadingProposals ? (
              <p className="text-sm text-muted-foreground">Loading proposals...</p>
            ) : realProposals.length === 0 ? (
              <p className="text-sm text-muted-foreground">No proposals found.</p>
            ) : (
              realProposals.map((proposal) => (
                <div key={proposal.proposalId} className="rounded-md border p-3">
                  <Link 
                    to="/pi/$proposalId" 
                    params={{ proposalId: String(proposal.proposalId) }}
                    className="text-sm font-medium hover:underline text-primary"
                  >
                    View Proposal Details {proposal.proposalId.slice(0, 8)}... (v{proposal.currentVersion})
                  </Link>
                  <p className="text-xs text-muted-foreground mt-1">
                    Status: {proposal.status}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Created: {new Date(proposal.createdAt).toLocaleDateString()}
                  </p>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1">
            <CardTitle>Dataset Search</CardTitle>
            <CardDescription>
              Search datasets to include in proposals.
            </CardDescription>
          </div>
          <Button asChild>
            <Link to="/pi/new-proposal">Add New Proposal</Link>
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="dataset-search">Search</Label>
            <Input
              id="dataset-search"
              placeholder="Search by dataset name or source"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
            />
          </div>

          <div className="space-y-3">
            {filteredDatasets.map((dataset) => (
              <div key={dataset.id} className="rounded-md border p-3">
                <p className="text-sm font-medium">{dataset.name}</p>
                <p className="text-xs text-muted-foreground">
                  {dataset.source}
                </p>
              </div>
            ))}
            {filteredDatasets.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No datasets found.
              </p>
            ) : null}
          </div>
        </CardContent>
      </Card>
    </main>
  )
}
