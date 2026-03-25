'use client'

import { useEffect, useState } from 'react'
import {
    Stethoscope,
    MessageSquare,
    AlertTriangle,
    Users,
    Clock,
    ChevronRight,
    TrendingUp,
} from 'lucide-react'
import TopBar from '@/components/TopBar'
import StatCard from '@/components/StatCard'
import StatusBadge from '@/components/StatusBadge'
import { supabase } from '@/lib/supabase'
import { Treatment, DoctorAlert, Patient } from '@/lib/database.types'
import { formatDateTime } from '@/lib/utils'
import Link from 'next/link'

interface Stats {
    todayTreatments: number
    pendingMessages: number
    activeAlerts: number
    totalPatients: number
}

export default function DashboardPage() {
    const [stats, setStats] = useState<Stats>({
        todayTreatments: 0,
        pendingMessages: 0,
        activeAlerts: 0,
        totalPatients: 0,
    })
    const [recentTreatments, setRecentTreatments] = useState<(Treatment & { patient?: Patient })[]>([])
    const [recentAlerts, setRecentAlerts] = useState<(DoctorAlert & { patient?: Patient })[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        fetchDashboardData()
    }, [])

    async function fetchDashboardData() {
        try {
            const today = new Date()
            today.setHours(0, 0, 0, 0)
            const todayISO = today.toISOString()
            const tomorrowISO = new Date(today.getTime() + 86400000).toISOString()

            const [
                todayTreatmentsRes,
                pendingMessagesRes,
                activeAlertsRes,
                totalPatientsRes,
                recentTreatmentsRes,
                recentAlertsRes,
            ] = await Promise.all([
                supabase
                    .from('treatments')
                    .select('id', { count: 'exact', head: true })
                    .gte('treatment_date', todayISO)
                    .lt('treatment_date', tomorrowISO),
                supabase
                    .from('messages')
                    .select('id', { count: 'exact', head: true })
                    .eq('status', 'pending'),
                supabase
                    .from('doctor_alerts')
                    .select('id', { count: 'exact', head: true })
                    .in('status', ['new', 'seen']),
                supabase
                    .from('patients')
                    .select('id', { count: 'exact', head: true }),
                supabase
                    .from('treatments')
                    .select('*, patient:patients(id, name, phone)')
                    .order('created_at', { ascending: false })
                    .limit(5),
                supabase
                    .from('doctor_alerts')
                    .select('*, patient:patients(id, name, phone)')
                    .order('created_at', { ascending: false })
                    .limit(5),
            ])

            setStats({
                todayTreatments: todayTreatmentsRes.count ?? 0,
                pendingMessages: pendingMessagesRes.count ?? 0,
                activeAlerts: activeAlertsRes.count ?? 0,
                totalPatients: totalPatientsRes.count ?? 0,
            })

            setRecentTreatments((recentTreatmentsRes.data as any) ?? [])
            setRecentAlerts((recentAlertsRes.data as any) ?? [])
        } catch (error) {
            console.error('Dashboard verisi yüklenirken hata:', error)
        } finally {
            setLoading(false)
        }
    }

    return (
        <>
            <TopBar
                title="Ana Sayfa"
                subtitle={`Hoş geldiniz! ${new Date().toLocaleDateString('tr-TR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}`}
            />

            <div className="p-6 space-y-6">
                {/* Stats Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                    <StatCard
                        title="Bugünkü İşlemler"
                        value={stats.todayTreatments}
                        icon={Stethoscope}
                        color="blue"
                        trend="Bugün yapılan işlemler"
                        loading={loading}
                    />
                    <StatCard
                        title="Bekleyen Mesajlar"
                        value={stats.pendingMessages}
                        icon={MessageSquare}
                        color="amber"
                        trend="Gönderilmeyi bekliyor"
                        loading={loading}
                    />
                    <StatCard
                        title="Aktif Uyarılar"
                        value={stats.activeAlerts}
                        icon={AlertTriangle}
                        color="rose"
                        trend="Yanıt bekleyen uyarılar"
                        loading={loading}
                    />
                    <StatCard
                        title="Toplam Hasta"
                        value={stats.totalPatients}
                        icon={Users}
                        color="teal"
                        trend="Kayıtlı hasta sayısı"
                        loading={loading}
                    />
                </div>

                {/* Content Grid */}
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                    {/* Recent Treatments */}
                    <div className="card">
                        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
                            <div className="flex items-center gap-2">
                                <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center">
                                    <Stethoscope className="w-4 h-4 text-blue-600" />
                                </div>
                                <h3 className="font-semibold text-slate-800">Son İşlemler</h3>
                            </div>
                            <Link
                                href="/dashboard/islemler"
                                className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-700 font-medium transition-colors"
                            >
                                Tümünü gör
                                <ChevronRight className="w-4 h-4" />
                            </Link>
                        </div>
                        <div className="divide-y divide-slate-50">
                            {loading ? (
                                Array.from({ length: 3 }).map((_, i) => (
                                    <div key={i} className="px-5 py-3.5 flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-full bg-slate-200 animate-pulse flex-shrink-0" />
                                        <div className="flex-1 space-y-1.5">
                                            <div className="h-3.5 bg-slate-200 rounded animate-pulse w-32" />
                                            <div className="h-3 bg-slate-100 rounded animate-pulse w-24" />
                                        </div>
                                    </div>
                                ))
                            ) : recentTreatments.length === 0 ? (
                                <div className="px-5 py-10 text-center">
                                    <Stethoscope className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                                    <p className="text-sm text-slate-400">Henüz işlem kaydı yok</p>
                                </div>
                            ) : (
                                recentTreatments.map((t) => (
                                    <div key={t.id} className="px-5 py-3.5 flex items-center gap-3 hover:bg-slate-50 transition-colors">
                                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-teal-500 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                                            {(t as any).patient?.name?.charAt(0) ?? '?'}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-semibold text-slate-800 truncate">
                                                {(t as any).patient?.name ?? 'Bilinmiyor'}
                                            </p>
                                            <p className="text-xs text-slate-500 truncate">{t.treatment_type}</p>
                                        </div>
                                        <div className="text-right flex-shrink-0">
                                            <p className="text-xs text-slate-400 flex items-center gap-1 justify-end">
                                                <Clock className="w-3 h-3" />
                                                {formatDateTime(t.treatment_date)}
                                            </p>
                                            <StatusBadge status={t.status} type="treatment" className="mt-1" />
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>

                    {/* Recent Alerts */}
                    <div className="card">
                        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
                            <div className="flex items-center gap-2">
                                <div className="w-8 h-8 rounded-lg bg-rose-100 flex items-center justify-center">
                                    <AlertTriangle className="w-4 h-4 text-rose-600" />
                                </div>
                                <h3 className="font-semibold text-slate-800">Son Uyarılar</h3>
                            </div>
                            <Link
                                href="/dashboard/uyarilar"
                                className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-700 font-medium transition-colors"
                            >
                                Tümünü gör
                                <ChevronRight className="w-4 h-4" />
                            </Link>
                        </div>
                        <div className="divide-y divide-slate-50">
                            {loading ? (
                                Array.from({ length: 3 }).map((_, i) => (
                                    <div key={i} className="px-5 py-3.5 flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-full bg-slate-200 animate-pulse flex-shrink-0" />
                                        <div className="flex-1 space-y-1.5">
                                            <div className="h-3.5 bg-slate-200 rounded animate-pulse w-32" />
                                            <div className="h-3 bg-slate-100 rounded animate-pulse w-48" />
                                        </div>
                                    </div>
                                ))
                            ) : recentAlerts.length === 0 ? (
                                <div className="px-5 py-10 text-center">
                                    <TrendingUp className="w-8 h-8 text-emerald-300 mx-auto mb-2" />
                                    <p className="text-sm text-slate-400">Aktif uyarı yok — harika!</p>
                                </div>
                            ) : (
                                recentAlerts.map((a) => (
                                    <div key={a.id} className="px-5 py-3.5 flex items-center gap-3 hover:bg-slate-50 transition-colors">
                                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-rose-500 to-orange-500 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                                            {(a as any).patient?.name?.charAt(0) ?? '!'}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-semibold text-slate-800 truncate">
                                                {(a as any).patient?.name ?? 'Bilinmiyor'}
                                            </p>
                                            <p className="text-xs text-slate-500 truncate">{a.alert_message}</p>
                                        </div>
                                        <div className="flex-shrink-0">
                                            <StatusBadge status={a.status} type="alert" />
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
}
