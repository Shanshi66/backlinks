import { CheckCircle, Clock, List, SkipForward } from 'lucide-react'

type Stats = {
  total: number
  pending: number
  submitted: number
  skipped: number
}

type Props = {
  stats: Stats
  isLoading?: boolean
}

export function StatsCards({ stats, isLoading }: Props) {
  const cards = [
    {
      label: 'Total',
      value: stats.total,
      icon: List,
      color: 'text-foreground',
    },
    {
      label: 'Pending',
      value: stats.pending,
      icon: Clock,
      color: 'text-yellow-600',
    },
    {
      label: 'Submitted',
      value: stats.submitted,
      icon: CheckCircle,
      color: 'text-green-600',
    },
    {
      label: 'Skipped',
      value: stats.skipped,
      icon: SkipForward,
      color: 'text-muted-foreground',
    },
  ]

  return (
    <div className="grid grid-cols-4 gap-4">
      {cards.map((card) => (
        <div
          key={card.label}
          className="rounded-lg border border-border bg-card p-4"
        >
          <div className="flex items-center gap-2">
            <card.icon className={`h-4 w-4 ${card.color}`} />
            <p className="text-sm text-muted-foreground">{card.label}</p>
          </div>
          <p className={`mt-1 text-2xl font-bold ${card.color}`}>
            {isLoading ? '--' : card.value}
          </p>
        </div>
      ))}
    </div>
  )
}
