import { cn } from '@/lib/utils'
import { MESSAGE_STATUS_LABELS, ALERT_STATUS_LABELS } from '@/lib/database.types'

interface BadgeProps {
    status: string
    type?: 'message' | 'alert' | 'treatment'
    className?: string
}

const statusClasses: Record<string, string> = {
    // Message statuses
    pending: 'badge-pending',
    sent: 'badge-sent',
    delivered: 'badge-delivered',
    read: 'badge-read',
    failed: 'badge-failed',
    // Alert statuses
    new: 'badge-new',
    seen: 'badge-seen',
    resolved: 'badge-resolved',
    // Treatment statuses
    completed: 'badge-sent',
    scheduled: 'badge-delivered',
    cancelled: 'badge-failed',
}

export default function StatusBadge({ status, type, className }: BadgeProps) {
    const label =
        type === 'message'
            ? (MESSAGE_STATUS_LABELS[status] ?? status)
            : type === 'alert'
                ? (ALERT_STATUS_LABELS[status] ?? status)
                : status

    return (
        <span
            className={cn(
                'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold',
                statusClasses[status] ?? 'bg-slate-100 text-slate-600',
                className
            )}
        >
            {label}
        </span>
    )
}
