'use client'

import { useEffect, useState, useCallback } from 'react'
import { AlertTriangle, Check, Eye } from 'lucide-react'
import TopBar from '@/components/TopBar'
import StatusBadge from '@/components/StatusBadge'
import { supabase } from '@/lib/supabase'
import { DoctorAlert, Patient } from '@/lib/database.types'
import { formatDateTime, cn } from '@/lib/utils'

const STATUS_FILTERS = ['Tümü', 'new', 'seen', 'resolved']
const STATUS_LABELS: Record<string, string> = {
    'Tümü': 'Tümü',
    new: 'Yeni',
    seen: 'Görüldü',
    resolved: 'Çözüldü',
}

export default function UyarilarPage() {
    const [alerts, setAlerts] = useState<(DoctorAlert & { patient?: Patient })[]>([])
    const [loading, setLoading] = useState(true)
    const [statusFilter, setStatusFilter] = useState('Tümü')
    const [expandedId, setExpandedId] = useState<string | null>(null)

    const fetchAlerts = useCallback(async () => {
        setLoading(true)
        let query = supabase
            .from('doctor_alerts')
            .select('*, patient:patients(id, name, phone)')
            .order('created_at', { ascending: false })

        if (statusFilter !== 'Tümü') {
            query = query.eq('status', statusFilter)
        }

        const { data } = await query
        if (data) setAlerts(data as any)
        setLoading(false)
    }, [statusFilter])

    // Real-time subscription
    useEffect(() => {
        fetchAlerts()
        const channel = supabase
            .channel('doctor_alerts')
            .on('postgres_changes', { event: '*', schema: 'public', table: 'doctor_alerts' }, () => {
                fetchAlerts()
            })
            .subscribe()
        return () => {
            supabase.removeChannel(channel)
        }
    }, [fetchAlerts])

    async function updateStatus(id: string, status: string) {
        await supabase.from('doctor_alerts').update({ status }).eq('id', id)
        fetchAlerts()
    }

    return (
        <>
            <TopBar title="Uyarılar" subtitle="Doktor uyarıları ve hasta bildirimleri" />

            <div className="p-6 space-y-5">
                {/* Filter Pills */}
                <div className="flex items-center gap-2 flex-wrap">
                    {STATUS_FILTERS.map((s) => (
                        <button
                            key={s}
                            onClick={() => setStatusFilter(s)}
                            className={`px-4 py-2 text-sm font-semibold rounded-xl transition-all ${statusFilter === s
                                ? 'bg-rose-600 text-white shadow-md'
                                : 'bg-white text-slate-600 border border-slate-200 hover:border-rose-300 hover:text-rose-600'
                                }`}
                        >
                            {STATUS_LABELS[s]}
                        </button>
                    ))}
                </div>

                {/* Alerts List */}
                <div className="space-y-3">
                    {loading ? (
                        Array.from({ length: 4 }).map((_, i) => (
                            <div key={i} className="card p-5">
                                <div className="flex items-start gap-4">
                                    <div className="w-11 h-11 rounded-xl bg-slate-200 animate-pulse flex-shrink-0" />
                                    <div className="flex-1 space-y-2">
                                        <div className="h-4 bg-slate-200 rounded animate-pulse w-36" />
                                        <div className="h-3 bg-slate-100 rounded animate-pulse w-full" />
                                    </div>
                                </div>
                            </div>
                        ))
                    ) : alerts.length === 0 ? (
                        <div className="card py-20 text-center">
                            <div className="w-16 h-16 rounded-2xl bg-emerald-100 flex items-center justify-center mx-auto mb-4">
                                <Check className="w-8 h-8 text-emerald-600" />
                            </div>
                            <p className="text-slate-600 font-semibold text-lg">Harika! Aktif uyarı yok</p>
                            <p className="text-slate-400 text-sm mt-1">Tüm uyarılar çözüldü</p>
                        </div>
                    ) : (
                        alerts.map((alert) => (
                            <div key={alert.id} className={cn('card overflow-hidden animate-fade-in-up', alert.status === 'new' && 'border-l-4 border-l-rose-500')}>
                                <div
                                    className="p-5 cursor-pointer hover:bg-slate-50 transition-colors"
                                    onClick={() => setExpandedId(expandedId === alert.id ? null : alert.id)}
                                >
                                    <div className="flex items-start gap-4">
                                        <div className={cn(
                                            'w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0',
                                            alert.status === 'new' ? 'bg-rose-100' : alert.status === 'seen' ? 'bg-amber-100' : 'bg-emerald-100'
                                        )}>
                                            <AlertTriangle className={cn(
                                                'w-5 h-5',
                                                alert.status === 'new' ? 'text-rose-600' : alert.status === 'seen' ? 'text-amber-600' : 'text-emerald-600'
                                            )} />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2 mb-1">
                                                <p className="text-sm font-semibold text-slate-800">
                                                    {(alert as any).patient?.name ?? 'Bilinmiyor'}
                                                </p>
                                                <span className="text-xs px-2 py-0.5 bg-slate-100 text-slate-600 rounded-full font-medium">
                                                    {alert.alert_type}
                                                </span>
                                            </div>
                                            <p className="text-sm text-slate-600 line-clamp-2">{alert.alert_message}</p>
                                            <p className="text-xs text-slate-400 mt-1.5">{formatDateTime(alert.created_at)}</p>
                                        </div>
                                        <div className="flex items-center gap-2 flex-shrink-0">
                                            <StatusBadge status={alert.status} type="alert" />
                                        </div>
                                    </div>
                                </div>

                                {/* Expanded Details */}
                                {expandedId === alert.id && (
                                    <div className="px-5 pb-5 border-t border-slate-100 pt-4 space-y-4 animate-fade-in-up">
                                        {alert.patient_message && (
                                            <div className="p-3 bg-slate-50 rounded-xl">
                                                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Hastanın Mesajı</p>
                                                <p className="text-sm text-slate-700 italic">"{alert.patient_message}"</p>
                                            </div>
                                        )}
                                        <div className="p-3 bg-blue-50 rounded-xl">
                                            <p className="text-xs font-semibold text-blue-600 uppercase tracking-wider mb-1.5">Uyarı Detayı</p>
                                            <p className="text-sm text-slate-700">{alert.alert_message}</p>
                                        </div>
                                        <div className="flex gap-2">
                                            {alert.status === 'new' && (
                                                <button
                                                    onClick={() => updateStatus(alert.id, 'seen')}
                                                    className="flex items-center gap-2 px-3 py-2 text-xs font-semibold bg-amber-100 text-amber-700 hover:bg-amber-200 rounded-lg transition-colors"
                                                >
                                                    <Eye className="w-3.5 h-3.5" />
                                                    Görüldü Olarak İşaretle
                                                </button>
                                            )}
                                            {alert.status !== 'resolved' && (
                                                <button
                                                    onClick={() => updateStatus(alert.id, 'resolved')}
                                                    className="flex items-center gap-2 px-3 py-2 text-xs font-semibold bg-emerald-100 text-emerald-700 hover:bg-emerald-200 rounded-lg transition-colors"
                                                >
                                                    <Check className="w-3.5 h-3.5" />
                                                    Çözüldü Olarak İşaretle
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>
                        ))
                    )}
                </div>
            </div>
        </>
    )
}
