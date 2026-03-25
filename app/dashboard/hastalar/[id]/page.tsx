'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import {
    ArrowLeft,
    Phone,
    Mail,
    Calendar,
    Stethoscope,
    MessageSquare,
    FileText,
    User,
} from 'lucide-react'
import TopBar from '@/components/TopBar'
import StatusBadge from '@/components/StatusBadge'
import { supabase } from '@/lib/supabase'
import { Patient, Treatment, Message } from '@/lib/database.types'
import { formatDate, formatDateTime } from '@/lib/utils'
import Link from 'next/link'

export default function PatientDetailPage() {
    const { id } = useParams()
    const router = useRouter()
    const [patient, setPatient] = useState<Patient | null>(null)
    const [treatments, setTreatments] = useState<Treatment[]>([])
    const [messages, setMessages] = useState<Message[]>([])
    const [loading, setLoading] = useState(true)
    const [activeTab, setActiveTab] = useState<'treatments' | 'messages' | 'info'>('treatments')

    useEffect(() => {
        if (id) fetchPatientData()
    }, [id])

    async function fetchPatientData() {
        setLoading(true)
        const [patientRes, treatmentsRes, messagesRes] = await Promise.all([
            supabase.from('patients').select('*').eq('id', id as string).single(),
            supabase.from('treatments').select('*').eq('patient_id', id as string).order('treatment_date', { ascending: false }),
            supabase.from('messages').select('*').eq('patient_id', id as string).order('scheduled_at', { ascending: false }),
        ])
        if (patientRes.data) setPatient(patientRes.data)
        if (treatmentsRes.data) setTreatments(treatmentsRes.data)
        if (messagesRes.data) setMessages(messagesRes.data)
        setLoading(false)
    }

    if (loading) {
        return (
            <>
                <TopBar title="Hasta Detayı" />
                <div className="p-6">
                    <div className="h-48 bg-slate-200 rounded-2xl animate-pulse" />
                </div>
            </>
        )
    }

    if (!patient) {
        return (
            <>
                <TopBar title="Hasta Detayı" />
                <div className="p-6 text-center">
                    <p className="text-slate-500">Hasta bulunamadı</p>
                </div>
            </>
        )
    }

    return (
        <>
            <TopBar title={patient.name} subtitle="Hasta Detayı" />

            <div className="p-6 space-y-5">
                {/* Back button */}
                <button
                    onClick={() => router.back()}
                    className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-700 transition-colors"
                >
                    <ArrowLeft className="w-4 h-4" />
                    Geri Dön
                </button>

                {/* Patient Header Card */}
                <div className="card p-6">
                    <div className="flex items-start gap-5">
                        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-teal-500 flex items-center justify-center text-white text-2xl font-bold flex-shrink-0 shadow-lg">
                            {patient.name.charAt(0)}
                        </div>
                        <div className="flex-1">
                            <h2 className="text-xl font-bold text-slate-800">{patient.name}</h2>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-3">
                                <div className="flex items-center gap-2 text-sm text-slate-600">
                                    <Phone className="w-4 h-4 text-blue-500 flex-shrink-0" />
                                    <span>{patient.phone ?? '-'}</span>
                                </div>
                                <div className="flex items-center gap-2 text-sm text-slate-600">
                                    <Mail className="w-4 h-4 text-blue-500 flex-shrink-0" />
                                    <span>{patient.email ?? '-'}</span>
                                </div>
                                <div className="flex items-center gap-2 text-sm text-slate-600">
                                    <Calendar className="w-4 h-4 text-blue-500 flex-shrink-0" />
                                    <span>{patient.birth_date ? formatDate(patient.birth_date) : '-'}</span>
                                </div>
                                <div className="flex items-center gap-2 text-sm text-slate-600">
                                    <User className="w-4 h-4 text-blue-500 flex-shrink-0" />
                                    <span>Kayıt: {formatDate(patient.created_at)}</span>
                                </div>
                            </div>
                            {patient.notes && (
                                <div className="mt-3 p-3 bg-slate-50 rounded-xl">
                                    <p className="text-sm text-slate-600 flex items-start gap-2">
                                        <FileText className="w-4 h-4 text-slate-400 flex-shrink-0 mt-0.5" />
                                        {patient.notes}
                                    </p>
                                </div>
                            )}
                        </div>
                        <div className="flex gap-2">
                            <span className="px-3 py-1 bg-emerald-100 text-emerald-700 text-xs font-semibold rounded-full">
                                {treatments.length} İşlem
                            </span>
                            <span className="px-3 py-1 bg-blue-100 text-blue-700 text-xs font-semibold rounded-full">
                                {messages.length} Mesaj
                            </span>
                        </div>
                    </div>
                </div>

                {/* Tabs */}
                <div className="flex gap-1 p-1 bg-slate-100 rounded-xl w-fit">
                    {(['treatments', 'messages', 'info'] as const).map((tab) => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`px-4 py-2 text-sm font-medium rounded-lg transition-all ${activeTab === tab
                                ? 'bg-white text-slate-800 shadow-sm'
                                : 'text-slate-500 hover:text-slate-700'
                                }`}
                        >
                            {tab === 'treatments' ? `İşlemler (${treatments.length})` : tab === 'messages' ? `Mesajlar (${messages.length})` : 'Bilgiler'}
                        </button>
                    ))}
                </div>

                {/* Tab Content */}
                {activeTab === 'treatments' && (
                    <div className="card">
                        {treatments.length === 0 ? (
                            <div className="p-12 text-center">
                                <Stethoscope className="w-10 h-10 text-slate-200 mx-auto mb-2" />
                                <p className="text-slate-400">Henüz işlem kaydı yok</p>
                            </div>
                        ) : (
                            <div className="divide-y divide-slate-100">
                                {treatments.map((treatment) => (
                                    <div key={treatment.id} className="px-5 py-4 hover:bg-slate-50 transition-colors">
                                        <div className="flex items-start justify-between">
                                            <div>
                                                <p className="font-semibold text-slate-800">{treatment.treatment_type}</p>
                                                {treatment.treatment_name && (
                                                    <p className="text-sm text-slate-500 mt-0.5">{treatment.treatment_name}</p>
                                                )}
                                                <div className="flex flex-wrap gap-3 mt-2">
                                                    {treatment.product_used && (
                                                        <span className="text-xs text-slate-500">Ürün: {treatment.product_used}</span>
                                                    )}
                                                    {treatment.amount && (
                                                        <span className="text-xs text-slate-500">Miktar: {treatment.amount}</span>
                                                    )}
                                                </div>
                                                {treatment.notes && (
                                                    <p className="text-xs text-slate-400 mt-1.5 italic">{treatment.notes}</p>
                                                )}
                                            </div>
                                            <div className="text-right flex flex-col items-end gap-1.5">
                                                <StatusBadge status={treatment.status} type="treatment" />
                                                <p className="text-xs text-slate-400">{formatDateTime(treatment.treatment_date)}</p>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {activeTab === 'messages' && (
                    <div className="card">
                        {messages.length === 0 ? (
                            <div className="p-12 text-center">
                                <MessageSquare className="w-10 h-10 text-slate-200 mx-auto mb-2" />
                                <p className="text-slate-400">Henüz mesaj kaydı yok</p>
                            </div>
                        ) : (
                            <div className="divide-y divide-slate-100">
                                {messages.map((msg) => (
                                    <div key={msg.id} className="px-5 py-4 hover:bg-slate-50 transition-colors">
                                        <div className="flex items-start justify-between gap-4">
                                            <div className="flex-1">
                                                <p className="text-sm text-slate-700">{msg.message_text}</p>
                                                <p className="text-xs text-slate-400 mt-1">Tür: {msg.message_type}</p>
                                            </div>
                                            <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
                                                <StatusBadge status={msg.status} type="message" />
                                                {msg.scheduled_at && (
                                                    <p className="text-xs text-slate-400">{formatDateTime(msg.scheduled_at)}</p>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {activeTab === 'info' && (
                    <div className="card p-5 space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Ad Soyad</label>
                                <p className="mt-1 text-sm text-slate-800 font-medium">{patient.name}</p>
                            </div>
                            <div>
                                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Telefon</label>
                                <p className="mt-1 text-sm text-slate-800 font-medium">{patient.phone ?? '-'}</p>
                            </div>
                            <div>
                                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">E-posta</label>
                                <p className="mt-1 text-sm text-slate-800 font-medium">{patient.email ?? '-'}</p>
                            </div>
                            <div>
                                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Doğum Tarihi</label>
                                <p className="mt-1 text-sm text-slate-800 font-medium">{patient.birth_date ? formatDate(patient.birth_date) : '-'}</p>
                            </div>
                            <div>
                                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Kayıt Tarihi</label>
                                <p className="mt-1 text-sm text-slate-800 font-medium">{formatDate(patient.created_at)}</p>
                            </div>
                        </div>
                        {patient.notes && (
                            <div>
                                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Notlar</label>
                                <p className="mt-1 text-sm text-slate-800">{patient.notes}</p>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </>
    )
}
