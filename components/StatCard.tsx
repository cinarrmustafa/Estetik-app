import { cn } from '@/lib/utils'
import { LucideIcon } from 'lucide-react'

interface StatCardProps {
    title: string
    value: string | number
    icon: LucideIcon
    trend?: string
    trendUp?: boolean
    color?: 'blue' | 'teal' | 'amber' | 'rose' | 'purple' | 'emerald'
    loading?: boolean
}

const colorMap = {
    blue: {
        bg: 'bg-blue-50',
        icon: 'bg-blue-600',
        text: 'text-blue-600',
        trend: 'text-blue-500',
    },
    teal: {
        bg: 'bg-teal-50',
        icon: 'bg-teal-600',
        text: 'text-teal-600',
        trend: 'text-teal-500',
    },
    amber: {
        bg: 'bg-amber-50',
        icon: 'bg-amber-500',
        text: 'text-amber-600',
        trend: 'text-amber-500',
    },
    rose: {
        bg: 'bg-rose-50',
        icon: 'bg-rose-500',
        text: 'text-rose-600',
        trend: 'text-rose-500',
    },
    purple: {
        bg: 'bg-purple-50',
        icon: 'bg-purple-600',
        text: 'text-purple-600',
        trend: 'text-purple-500',
    },
    emerald: {
        bg: 'bg-emerald-50',
        icon: 'bg-emerald-600',
        text: 'text-emerald-600',
        trend: 'text-emerald-500',
    },
}

export default function StatCard({
    title,
    value,
    icon: Icon,
    trend,
    trendUp,
    color = 'blue',
    loading,
}: StatCardProps) {
    const colors = colorMap[color]

    return (
        <div className="card p-5 flex flex-col gap-4 animate-fade-in-up">
            <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-500">{title}</span>
                <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center', colors.icon)}>
                    <Icon className="w-5 h-5 text-white" />
                </div>
            </div>
            <div>
                {loading ? (
                    <div className="h-8 w-16 bg-slate-200 rounded animate-pulse" />
                ) : (
                    <p className="text-3xl font-bold text-slate-800 leading-none">{value}</p>
                )}
                {trend && (
                    <p className={cn('text-xs mt-1.5 font-medium', trendUp ? 'text-emerald-600' : 'text-slate-400')}>
                        {trend}
                    </p>
                )}
            </div>
        </div>
    )
}
