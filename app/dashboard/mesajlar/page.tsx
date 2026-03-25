'use client'

import { useEffect, useState, useCallback } from 'react'
import { MessageSquare, Search, Filter } from 'lucide-react'
import TopBar from '@/components/TopBar'
import StatusBadge from '@/components/StatusBadge'
import { supabase } from '@/lib/supabase'
import { Message, Patient } from '@/lib/database.types'
import { formatDateTime } from '@/lib/utils'

const STATUS_FILTERS = ['Tümü', 'pending', 'sent', 'delivered', 'read', 'failed']
const STATUS_LABELS: Record<string, string> = {
    'Tümü': 'Tümü',
    pending: 'Bekliyor',
    sent: 'Gönderildi',
    delivered: 'İletildi',
    read: 'Okundu',
    failed: 'Başarısız',
}

export default function MesajlarPage() {
    const [messages, setMessages] = useState<(Message & { patient?: Patient })[]>([])
    const [loading, setLoading] = useState(true)
    const [search, setSearch] = useState('')
    const [statusFilter, setStatusFilter] = useState('Tümü')

    const fetchMessages = useCallback(async () => {
        setLoading(true)
        let query = supabase
            .from('messages')
            .select('*, patient:patients(id, name, phone)')
            .order('scheduled_at', { ascending: false })
            .limit(100)

        if (statusFilter !== 'Tümü') {
            query = query.eq('status', statusFilter)
        }

        const { data } = await query
        if (data) setMessages(data as any)
        setLoading(false)
    }, [statusFilter])

    useEffect(() => {
        fetchMessages()
    }, [fetchMessages])

    const filtered = search
        ? messages.filter(
            (m) =>
                (m as any).patient?.name?.toLowerCase().includes(search.toLowerCase()) ||
                m.message_text.toLowerCase().includes(search.toLowerCase())
        )
        : messages

    return (
        <>
            <TopBar title="Mesajlar" subtitle="WhatsApp takip mesajlarını görüntüleyin" />

            <div className="p-6 space-y-5">
                {/* Toolbar */}
                <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
                    <div className="relative flex-1 max-w-sm">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Mesaj ara..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full pl-9 pr-4 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-sm"
                        />
                    </div>
                    {/* Status Filter Pills */}
                    <div className="flex items-center gap-1.5 flex-wrap">
                        <Filter className="w-4 h-4 text-slate-400" />
                        {STATUS_FILTERS.map((s) => (
                            <button
                                key={s}
                                onClick={() => setStatusFilter(s)}
                                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${statusFilter === s
                                        ? 'bg-blue-600 text-white shadow-md'
                                        : 'bg-white text-slate-600 border border-slate-200 hover:border-blue-300 hover:text-blue-600'
                                    }`}
                            >
                                {STATUS_LABELS[s]}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Messages List */}
                <div className="card overflow-hidden">
                    {loading ? (
                        <div className="divide-y divide-slate-100">
                            {Array.from({ length: 6 }).map((_, i) => (
                                <div key={i} className="px-5 py-4 flex items-start gap-4">
                                    <div className="w-10 h-10 rounded-full bg-slate-200 animate-pulse flex-shrink-0" />
                                    <div className="flex-1 space-y-2">
                                        <div className="h-4 bg-slate-200 rounded animate-pulse w-32" />
                                        <div className="h-3 bg-slate-100 rounded animate-pulse w-full" />
                                        <div className="h-3 bg-slate-100 rounded animate-pulse w-2/3" />
                                    </div>
                                    <div className="h-5 bg-slate-100 rounded-full animate-pulse w-16 flex-shrink-0" />
                                </div>
                            ))}
                        </div>
                    ) : filtered.length === 0 ? (
                        <div className="py-16 text-center">
                            <MessageSquare className="w-12 h-12 text-slate-200 mx-auto mb-3" />
                            <p className="text-slate-400 font-medium">Mesaj bulunamadı</p>
                            <p className="text-slate-300 text-sm mt-1">İşlem ekledikçe mesajlar otomatik oluşturulacak</p>
                        </div>
                    ) : (
                        <div className="divide-y divide-slate-100">
                            {filtered.map((msg) => (
                                <div key={msg.id} className="px-5 py-4 hover:bg-slate-50 transition-colors">
                                    <div className="flex items-start gap-4">
                                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                                            {(msg as any).patient?.name?.charAt(0) ?? '?'}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2 mb-1">
                                                <p className="text-sm font-semibold text-slate-800">
                                                    {(msg as any).patient?.name ?? 'Bilinmiyor'}
                                                </p>
                                                <span className="text-xs text-slate-400">·</span>
                                                <span className="text-xs text-slate-500 capitalize">{msg.message_type}</span>
                                            </div>
                                            <p className="text-sm text-slate-600 leading-relaxed line-clamp-2">{msg.message_text}</p>
                                            <div className="flex items-center gap-3 mt-2">
                                                {msg.scheduled_at && (
                                                    <span className="text-xs text-slate-400">
                                                        Planlandı: {formatDateTime(msg.scheduled_at)}
                                                    </span>
                                                )}
                                                {msg.sent_at && (
                                                    <span className="text-xs text-slate-400">
                                                        Gönderildi: {formatDateTime(msg.sent_at)}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                        <div className="flex-shrink-0">
                                            <StatusBadge status={msg.status} type="message" />
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </>
    )
}
