import { Link, createFileRoute } from '@tanstack/react-router'
import { useMemo, useState } from 'react'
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

  const pendingProposals = [
    {
      id: 'pp-1',
      title: 'Diabetic Retinopathy Screening',
      status: 'Pending Coordinator',
    },
    {
      id: 'pp-2',
      title: 'Cardiac Readmission Forecasting',
      status: 'Pending PEC Review',
    },
  ]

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
            {pendingProposals.map((proposal) => (
              <div key={proposal.id} className="rounded-md border p-3">
                <p className="text-sm font-medium">{proposal.title}</p>
                <p className="text-xs text-muted-foreground">
                  {proposal.status}
                </p>
              </div>
            ))}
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
