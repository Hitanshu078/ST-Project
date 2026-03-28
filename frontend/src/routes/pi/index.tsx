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
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  AlertCircle,
  Clock,
  CheckCircle2,
  FileText,
  Search,
  Plus,
  History,
  Activity
} from 'lucide-react'

export const Route = createFileRoute('/pi/')({
  component: PiDashboardPage,
})

const statusConfig: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline" | "success" | "warning" | "info" | "purple" }> = {
  SUBMITTED: { label: 'Submitted', variant: 'info' },
  RESUBMITTED: { label: 'Resubmitted', variant: 'info' },
  UNDER_COORDINATOR_REVIEW: { label: 'Coordinator Review', variant: 'warning' },
  UNDER_PEC_REVIEW: { label: 'PEC Review', variant: 'purple' },
  PEC_APPROVED: { label: 'PEC Cleared', variant: 'success' },
  COORDINATOR_APPROVED: { label: 'Approved', variant: 'success' },
  REVISION_REQUESTED: { label: 'Revision Needed', variant: 'destructive' },
  REJECTED: { label: 'Rejected', variant: 'secondary' },
  DTA_SENT: { label: 'DTA Sent', variant: 'info' },
  DTA_SIGNED: { label: 'DTA Signed', variant: 'success' },
  DATA_ACCESS_GRANTED: { label: 'Access Granted', variant: 'success' },
}

function ProposalCard({ proposal }: { proposal: ProposalData }) {
  const config = statusConfig[proposal.status] || { label: proposal.status, variant: 'outline' }

  return (
    <div className="group relative flex items-center justify-between rounded-xl border bg-card p-4 transition-all hover:shadow-md hover:border-primary/20">
      <div className="flex items-center gap-4">
        <div className={`flex h-10 w-10 items-center justify-center rounded-full bg-muted/50 text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary transition-colors`}>
          <FileText size={20} />
        </div>
        <div className="space-y-1">
          <Link
            to="/pi/$proposalId"
            params={{ proposalId: String(proposal.proposalId) }}
            className="text-sm font-semibold leading-none hover:underline text-foreground"
          >
            {proposal.title}
          </Link>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span>Version {proposal.currentVersion}</span>
            <span>•</span>
            <span>{new Date(proposal.createdAt).toLocaleDateString()}</span>
          </div>
        </div>
      </div>
      <Badge variant={config.variant} className="capitalize">
        {config.label}
      </Badge>
    </div>
  )
}

function PiDashboardPage() {
  const [searchQuery, setSearchQuery] = useState('')
  const [realProposals, setRealProposals] = useState<ProposalData[]>([])
  const [loadingProposals, setLoadingProposals] = useState(true)

  useEffect(() => {
    viewProposals()
      .then((res) => {
        setRealProposals(res.proposals || [])
        setLoadingProposals(false)
      })
      .catch((err) => {
        console.error('Failed to load proposals', err)
        setLoadingProposals(false)
      })
  }, [])

  const grouped = useMemo(() => {
    const action: ProposalData[] = []
    const active: ProposalData[] = []
    const finalized: ProposalData[] = []

    realProposals.forEach(p => {
      const s = p.status
      if (s === 'REVISION_REQUESTED') action.push(p)
      else if (['SUBMITTED', 'RESUBMITTED', 'UNDER_COORDINATOR_REVIEW', 'UNDER_PEC_REVIEW', 'PEC_APPROVED'].includes(s)) active.push(p)
      else finalized.push(p)
    })

    return { action, active, finalized }
  }, [realProposals])

  const datasets = [
    { id: 'ds-1', name: 'Clinical Encounters 2024', source: 'Hospital Records' },
    { id: 'ds-2', name: 'Regional Lab Reports', source: 'Diagnostics Network' },
    { id: 'ds-3', name: 'Public Health Cohort', source: 'Survey Program' },
  ]

  const filteredDatasets = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase()
    if (!normalizedQuery) return datasets
    return datasets.filter(dataset =>
      dataset.name.toLowerCase().includes(normalizedQuery) ||
      dataset.source.toLowerCase().includes(normalizedQuery)
    )
  }, [datasets, searchQuery])

  return (
    <main className="mx-auto w-full max-w-5xl space-y-8 px-4 py-10 animate-in fade-in duration-500">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">PI Dashboard</h1>
          <p className="text-muted-foreground">Manage your research proposals and dataset access.</p>
        </div>
        <Button asChild className="shadow-lg shadow-primary/20">
          <Link to="/pi/new-proposal" className="flex items-center gap-2">
            <Plus size={18} />
            <span>New Proposal</span>
          </Link>
        </Button>
      </header>

      {grouped.action.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center gap-2 text-destructive">
            <AlertCircle size={20} />
            <h2 className="text-lg font-semibold">Action Required</h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {grouped.action.map(p => <ProposalCard key={p.proposalId} proposal={p} />)}
          </div>
        </section>
      )}

      <section className="space-y-4">
        <Tabs defaultValue="active" className="w-full">
          <div className="flex items-center justify-between">
            <TabsList className="bg-muted/50 p-1">
              <TabsTrigger value="active" className="flex items-center gap-2 px-4 py-2">
                <Activity size={16} />
                <span>Active Review</span>
                <Badge variant="secondary" className="ml-1 px-1.5 py-0 min-w-[1.25rem]">{grouped.active.length}</Badge>
              </TabsTrigger>
              <TabsTrigger value="history" className="flex items-center gap-2 px-4 py-2">
                <History size={16} />
                <span>History</span>
                <Badge variant="secondary" className="ml-1 px-1.5 py-0 min-w-[1.25rem]">{grouped.finalized.length}</Badge>
              </TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="active" className="mt-6">
            {loadingProposals ? (
              <div className="flex h-32 items-center justify-center rounded-xl border border-dashed text-muted-foreground">
                Loading active proposals...
              </div>
            ) : grouped.active.length === 0 ? (
              <div className="flex h-32 flex-col items-center justify-center gap-2 rounded-xl border border-dashed text-muted-foreground">
                <Clock size={32} strokeWidth={1.5} />
                <p>No active proposals under review.</p>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {grouped.active.map(p => <ProposalCard key={p.proposalId} proposal={p} />)}
              </div>
            )}
          </TabsContent>

          <TabsContent value="history" className="mt-6">
            {grouped.finalized.length === 0 ? (
              <div className="flex h-32 flex-col items-center justify-center gap-2 rounded-xl border border-dashed text-muted-foreground">
                <CheckCircle2 size={32} strokeWidth={1.5} />
                <p>No completed proposals yet.</p>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {grouped.finalized.map(p => <ProposalCard key={p.proposalId} proposal={p} />)}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </section>

      <Card className="border-none bg-muted/30 shadow-none">
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between px-6 py-6">
          <div className="space-y-1">
            <CardTitle className="text-xl">Dataset Marketplace</CardTitle>
            <CardDescription>
              Find existing clinical and research datasets for your study.
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent className="space-y-6 px-6 pb-8">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
            <Input
              id="dataset-search"
              placeholder="Search by dataset name, source, or area..."
              className="pl-10 h-11 bg-background"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredDatasets.map((dataset) => (
              <div key={dataset.id} className="group rounded-xl border bg-card p-4 transition-all hover:bg-muted/10">
                <p className="font-semibold text-sm">{dataset.name}</p>
                <div className="mt-1 flex items-center justify-between">
                  <p className="text-xs text-muted-foreground">{dataset.source}</p>
                  <Button variant="ghost" size="sm" className="h-7 px-2 text-[10px] opacity-0 group-hover:opacity-100 transition-opacity">
                    Learn More
                  </Button>
                </div>
              </div>
            ))}
            {filteredDatasets.length === 0 && (
              <p className="col-span-full py-4 text-center text-sm text-muted-foreground italic">
                No datasets matching your search criteria.
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    </main>
  )
}
