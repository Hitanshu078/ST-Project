import { Link, createFileRoute } from '@tanstack/react-router'
import {
  Activity,
  AlertCircle,
  CheckCircle2,
  Clock,
  History,
  Plus,
  Search,
} from 'lucide-react'
import { usePiDashboard } from './-usePiDashboard'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

import { PiProposalCard } from '@/components/pi/PiProposalCard'

export const Route = createFileRoute('/pi/')({
  component: PiDashboardPage,
})

function PiDashboardPage() {
  const {
    loadingProposals,
    grouped,
    searchQuery,
    setSearchQuery,
    filteredDatasets,
    refetch,
  } = usePiDashboard()

  return (
    <main className="mx-auto w-full max-w-5xl space-y-8 px-4 py-10 animate-in fade-in duration-500">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">PI Dashboard</h1>
          <p className="text-muted-foreground">
            Manage your research proposals and track progress.
          </p>
        </div>
        <Button asChild className="shadow-lg shadow-primary/20">
          <Link to="/pi/new-proposal" className="flex items-center gap-2">
            <Plus size={18} />
            <span>New Proposal</span>
          </Link>
        </Button>
      </header>

      {loadingProposals ? (
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <Skeleton className="h-6 w-40" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <PiProposalSkeleton />
            <PiProposalSkeleton />
          </div>
        </section>
      ) : grouped.action.length > 0 ? (
        <section className="space-y-4">
          <div className="flex items-center gap-2 text-destructive">
            <AlertCircle size={20} />
            <h2 className="text-lg font-semibold">Action Required</h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {grouped.action.map((p) => (
              <PiProposalCard key={p.proposalId} proposal={p} onRefresh={refetch} />
            ))}
          </div>
        </section>
      ) : null}

      <section className="space-y-4">
        <Tabs defaultValue="in-progress" className="w-full">
          <div className="flex items-center justify-between">
            <TabsList className="bg-muted/50 p-1">
              <TabsTrigger
                value="in-progress"
                className="flex items-center gap-2 px-4 py-2"
              >
                <Plus size={16} />
                <span>In Progress</span>
                <Badge variant="secondary" className="ml-1 min-w-5 px-1.5 py-0">
                  {grouped.inProgress.length}
                </Badge>
              </TabsTrigger>
              <TabsTrigger
                value="review"
                className="flex items-center gap-2 px-4 py-2"
              >
                <Activity size={16} />
                <span>Under Review</span>
                <Badge variant="secondary" className="ml-1 min-w-5 px-1.5 py-0">
                  {grouped.review.length}
                </Badge>
              </TabsTrigger>
              <TabsTrigger
                value="history"
                className="flex items-center gap-2 px-4 py-2"
              >
                <History size={16} />
                <span>History</span>
                <Badge variant="secondary" className="ml-1 min-w-5 px-1.5 py-0">
                  {grouped.finalized.length}
                </Badge>
              </TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="in-progress" className="mt-6">
            {loadingProposals ? (
              <div className="grid gap-4 sm:grid-cols-2">
                <PiProposalSkeleton />
                <PiProposalSkeleton />
              </div>
            ) : grouped.inProgress.length === 0 ? (
              <div className="flex h-32 flex-col items-center justify-center gap-2 rounded-xl border border-dashed text-muted-foreground">
                <Clock size={32} strokeWidth={1.5} />
                <p>No proposals in progress.</p>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {grouped.inProgress.map((p) => (
                  <PiProposalCard key={p.proposalId} proposal={p} onRefresh={refetch} />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="review" className="mt-6">
            {loadingProposals ? (
              <div className="grid gap-4 sm:grid-cols-2">
                <PiProposalSkeleton />
                <PiProposalSkeleton />
              </div>
            ) : grouped.review.length === 0 ? (
              <div className="flex h-32 flex-col items-center justify-center gap-2 rounded-xl border border-dashed text-muted-foreground">
                <Search size={32} strokeWidth={1.5} />
                <p>No proposals under active review.</p>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {grouped.review.map((p) => (
                  <PiProposalCard key={p.proposalId} proposal={p} onRefresh={refetch} />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="history" className="mt-6">
            {loadingProposals ? (
              <div className="grid gap-4 sm:grid-cols-2">
                <PiProposalSkeleton />
                <PiProposalSkeleton />
              </div>
            ) : grouped.finalized.length === 0 ? (
              <div className="flex h-32 flex-col items-center justify-center gap-2 rounded-xl border border-dashed text-muted-foreground">
                <CheckCircle2 size={32} strokeWidth={1.5} />
                <p>No completed proposals yet.</p>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {grouped.finalized.map((p) => (
                  <PiProposalCard key={p.proposalId} proposal={p} onRefresh={refetch} />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </section>

      <Card className="border-none bg-muted/30 shadow-none">
        <CardHeader className="flex flex-col gap-3 px-6 py-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1">
            <CardTitle className="text-xl">Dataset Marketplace</CardTitle>
            <CardDescription>
              Find existing clinical and research datasets for your study.
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent className="space-y-6 px-6 pb-8">
          <div className="relative">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
              size={18}
            />
            <Input
              id="dataset-search"
              placeholder="Search by dataset name, source, or area..."
              className="h-11 bg-background pl-10"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredDatasets.map((dataset) => (
              <div
                key={dataset.id}
                className="group rounded-xl border bg-card p-4 transition-all hover:bg-muted/10"
              >
                <p className="text-sm font-semibold">{dataset.name}</p>
                <div className="mt-1 flex items-center justify-between">
                  <p className="text-xs text-muted-foreground">
                    {dataset.source}
                  </p>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 px-2 text-[10px] opacity-0 transition-opacity group-hover:opacity-100"
                  >
                    Learn More
                  </Button>
                </div>
              </div>
            ))}
            {filteredDatasets.length === 0 && (
              <p className="col-span-full py-4 text-center text-sm italic text-muted-foreground">
                No datasets matching your search criteria.
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    </main>
  )
}

function PiProposalSkeleton() {
  return (
    <div className="rounded-xl border bg-card p-4">
      <div className="space-y-3">
        <Skeleton className="h-5 w-3/5" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-4/5" />
      </div>
      <div className="mt-4 flex gap-2">
        <Skeleton className="h-7 w-20" />
        <Skeleton className="h-7 w-20" />
      </div>
    </div>
  )
}
