'use client'

import { useEffect, useState, useCallback } from 'react'
import {
    Users,
    Plus,
    Search,
    Phone,
    Mail,
    Calendar,
    X,
    ChevronRight,
} from 'lucide-react'
import TopBar from '@/components/TopBar'
import { supabase } from '@/lib/supabase'
import { Patient } from '@/lib/database.types'
import { formatDate, cn } from '@/lib/utils'
import Link from 'next/link'

export default function HastalarPage() {
    const [patients, setPatients] = useState<Patient[]>([])
    const [loading, setLoading] = useState(true)
    const [search, setSearch] = useState('')
    const [showModal, setShowModal] = useState(false)
    const [saving, setSaving] = useState(false)
    const [form, setForm] = useState({
        name: '',
        phone: '',
        email: '',
        birth_date: '',
        notes: '',
    })

    const fetchPatients = useCallback(async () => {
        setLoading(true)
        const query = supabase
            .from('patients')
            .select('*')
            .order('created_at', { ascending: false })

        if (search) {
            query.ilike('name', `%${search}%`)
        }

        const { data, error } = await query
        if (!error && data) setPatients(data)
        setLoading(false)
    }, [search])

    useEffect(() => {
        fetchPatients()
    }, [fetchPatients])

    async function handleSave() {
        if (!form.name || !form.phone) return
        setSaving(true)
        try {
            // Use first available clinic_id or a default
            const { data: clinic } = await supabase.from('clinics').select('id').limit(1).single()
            const clinic_id = clinic?.id ?? '00000000-0000-0000-0000-000000000000'

            const { error } = await supabase.from('patients').insert({
                ...form,
                clinic_id,
                birth_date: form.birth_date || null,
                email: form.email || null,
                notes: form.notes || null,
            })
            if (!error) {
                setShowModal(false)
                setForm({ name: '', phone: '', email: '', birth_date: '', notes: '' })
                fetchPatients()
            }
        } finally {
            setSaving(false)
        }
    }

    return (
        <>
            <TopBar title="Hastalar" subtitle="Tüm kayıtlı hastaları görüntüleyin ve yönetin" />

            <div className="p-6 space-y-5">
                {/* Toolbar */}
                <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
                    <div className="relative flex-1 max-w-sm">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Hasta ara..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full pl-9 pr-4 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent shadow-sm"
                        />
                    </div>
                    <button
                        onClick={() => setShowModal(true)}
                        className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl transition-colors shadow-md shadow-blue-200"
                    >
                        <Plus className="w-4 h-4" />
                        Yeni Hasta Ekle
                    </button>
                </div>

                {/* Table */}
                <div className="card overflow-hidden">
                    <table className="w-full table-hover">
                        <thead>
                            <tr className="bg-slate-50 border-b border-slate-200">
                                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-5 py-3.5">Hasta</th>
                                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-5 py-3.5 hidden sm:table-cell">Telefon</th>
                                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-5 py-3.5 hidden md:table-cell">E-posta</th>
                                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-5 py-3.5 hidden lg:table-cell">Doğum Tarihi</th>
                                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-5 py-3.5 hidden lg:table-cell">Kayıt Tarihi</th>
                                <th className="px-5 py-3.5"></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {loading ? (
                                Array.from({ length: 5 }).map((_, i) => (
                                    <tr key={i}>
                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-9 h-9 rounded-full bg-slate-200 animate-pulse" />
                                                <div className="h-4 bg-slate-200 rounded animate-pulse w-28" />
                                            </div>
                                        </td>
                                        <td className="px-5 py-4 hidden sm:table-cell">
                                            <div className="h-4 bg-slate-100 rounded animate-pulse w-24" />
                                        </td>
                                        <td className="px-5 py-4 hidden md:table-cell">
                                            <div className="h-4 bg-slate-100 rounded animate-pulse w-32" />
                                        </td>
                                        <td className="px-5 py-4 hidden lg:table-cell">
                                            <div className="h-4 bg-slate-100 rounded animate-pulse w-20" />
                                        </td>
                                        <td className="px-5 py-4 hidden lg:table-cell">
                                            <div className="h-4 bg-slate-100 rounded animate-pulse w-20" />
                                        </td>
                                        <td className="px-5 py-4" />
                                    </tr>
                                ))
                            ) : patients.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-5 py-16 text-center">
                                        <Users className="w-12 h-12 text-slate-200 mx-auto mb-3" />
                                        <p className="text-slate-400 font-medium">Hasta bulunamadı</p>
                                        <p className="text-slate-300 text-sm mt-1">Yeni bir hasta eklemek için yukarıdaki butona tıklayın</p>
                                    </td>
                                </tr>
                            ) : (
                                patients.map((patient) => (
                                    <tr key={patient.id} className="hover:bg-slate-50 transition-colors">
                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-teal-500 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                                                    {patient.name.charAt(0)}
                                                </div>
                                                <div>
                                                    <p className="text-sm font-semibold text-slate-800">{patient.name}</p>
                                                    <p className="text-xs text-slate-400 sm:hidden">{patient.phone}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-5 py-4 hidden sm:table-cell">
                                            <span className="flex items-center gap-1.5 text-sm text-slate-600">
                                                <Phone className="w-3.5 h-3.5 text-slate-400" />
                                                {patient.phone ?? '-'}
                                            </span>
                                        </td>
                                        <td className="px-5 py-4 hidden md:table-cell">
                                            <span className="flex items-center gap-1.5 text-sm text-slate-600">
                                                <Mail className="w-3.5 h-3.5 text-slate-400" />
                                                {patient.email ?? '-'}
                                            </span>
                                        </td>
                                        <td className="px-5 py-4 hidden lg:table-cell">
                                            <span className="flex items-center gap-1.5 text-sm text-slate-600">
                                                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                                                {patient.birth_date ? formatDate(patient.birth_date) : '-'}
                                            </span>
                                        </td>
                                        <td className="px-5 py-4 hidden lg:table-cell">
                                            <span className="text-sm text-slate-500">{formatDate(patient.created_at)}</span>
                                        </td>
                                        <td className="px-5 py-4">
                                            <Link
                                                href={`/dashboard/hastalar/${patient.id}`}
                                                className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-700 font-medium transition-colors"
                                            >
                                                Detay
                                                <ChevronRight className="w-4 h-4" />
                                            </Link>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Add Patient Modal */}
            {showModal && (
                <div className="fixed inset-0 modal-overlay z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md animate-fade-in-up">
                        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
                            <h3 className="text-lg font-bold text-slate-800">Yeni Hasta Ekle</h3>
                            <button
                                onClick={() => setShowModal(false)}
                                className="w-8 h-8 rounded-lg hover:bg-slate-100 flex items-center justify-center transition-colors"
                            >
                                <X className="w-4 h-4 text-slate-500" />
                            </button>
                        </div>
                        <div className="px-6 py-4 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                                    Ad Soyad <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    value={form.name}
                                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                                    placeholder="Hasta adı ve soyadı"
                                    className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                                    Telefon <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="tel"
                                    value={form.phone}
                                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                                    placeholder="+90 5XX XXX XXXX"
                                    className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">E-posta</label>
                                <input
                                    type="email"
                                    value={form.email}
                                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                                    placeholder="ornek@email.com"
                                    className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">Doğum Tarihi</label>
                                <input
                                    type="date"
                                    value={form.birth_date}
                                    onChange={(e) => setForm({ ...form, birth_date: e.target.value })}
                                    className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">Notlar</label>
                                <textarea
                                    value={form.notes}
                                    onChange={(e) => setForm({ ...form, notes: e.target.value })}
                                    placeholder="Hasta hakkında notlar..."
                                    rows={3}
                                    className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                                />
                            </div>
                        </div>
                        <div className="flex gap-3 px-6 py-4 border-t border-slate-100">
                            <button
                                onClick={() => setShowModal(false)}
                                className="flex-1 px-4 py-2.5 text-sm font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
                            >
                                İptal
                            </button>
                            <button
                                onClick={handleSave}
                                disabled={!form.name || !form.phone || saving}
                                className={cn(
                                    'flex-1 px-4 py-2.5 text-sm font-semibold text-white rounded-xl transition-colors',
                                    !form.name || !form.phone || saving
                                        ? 'bg-blue-300 cursor-not-allowed'
                                        : 'bg-blue-600 hover:bg-blue-700'
                                )}
                            >
                                {saving ? 'Kaydediliyor...' : 'Kaydet'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    )
}
