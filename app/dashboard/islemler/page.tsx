'use client'

import { useEffect, useState, useCallback } from 'react'
import {
    Stethoscope,
    Plus,
    Search,
    X,
    User,
    Clock,
    ChevronRight,
} from 'lucide-react'
import TopBar from '@/components/TopBar'
import StatusBadge from '@/components/StatusBadge'
import { supabase } from '@/lib/supabase'
import { Treatment, Patient, Doctor, MessageTemplate, TREATMENT_TYPES } from '@/lib/database.types'
import { formatDateTime, cn, addHours } from '@/lib/utils'

export default function IslemlerPage() {
    const [treatments, setTreatments] = useState<(Treatment & { patient?: Patient; doctor?: Doctor })[]>([])
    const [patients, setPatients] = useState<Patient[]>([])
    const [doctors, setDoctors] = useState<Doctor[]>([])
    const [loading, setLoading] = useState(true)
    const [search, setSearch] = useState('')
    const [showModal, setShowModal] = useState(false)
    const [saving, setSaving] = useState(false)
    const [form, setForm] = useState({
        patient_id: '',
        doctor_id: '',
        treatment_type: '',
        treatment_name: '',
        product_used: '',
        amount: '',
        treatment_date: '',
        next_session_date: '',
        notes: '',
    })
    const [clinicId, setClinicId] = useState<string>('')

    useEffect(() => {
        fetchClinicId()
        fetchPatients()
        fetchDoctors()
    }, [])

    useEffect(() => {
        fetchTreatments()
    }, [search])

    async function fetchClinicId() {
        const { data } = await supabase.from('clinics').select('id').limit(1).single()
        if (data) setClinicId(data.id)
    }

    async function fetchPatients() {
        const { data } = await supabase.from('patients').select('*').order('name')
        if (data) setPatients(data)
    }

    async function fetchDoctors() {
        const { data } = await supabase.from('doctors').select('*').order('name')
        if (data) setDoctors(data)
    }

    const fetchTreatments = useCallback(async () => {
        setLoading(true)
        const { data } = await supabase
            .from('treatments')
            .select('*, patient:patients(id, name, phone), doctor:doctors(id, name)')
            .order('treatment_date', { ascending: false })
            .limit(100)
        if (data) setTreatments(data as any)
        setLoading(false)
    }, [])

    async function handleSave() {
        if (!form.patient_id || !form.treatment_type || !form.treatment_date) return
        setSaving(true)
        try {
            const { data: treatment, error } = await supabase
                .from('treatments')
                .insert({
                    patient_id: form.patient_id,
                    doctor_id: form.doctor_id || null,
                    clinic_id: clinicId,
                    treatment_type: form.treatment_type,
                    treatment_name: form.treatment_name || null,
                    product_used: form.product_used || null,
                    amount: form.amount ? parseFloat(form.amount) : null,
                    treatment_date: new Date(form.treatment_date).toISOString(),
                    next_session_date: form.next_session_date ? new Date(form.next_session_date).toISOString() : null,
                    notes: form.notes || null,
                    status: 'completed',
                })
                .select()
                .single()

            if (!error && treatment) {
                // Fetch patient name for template replacement
                const { data: patientData } = await supabase
                    .from('patients')
                    .select('name')
                    .eq('id', form.patient_id)
                    .single()
                const patientName = patientData?.name ?? 'Değerli Hastamız'

                // Fetch active message templates for this treatment type
                const { data: templates } = await supabase
                    .from('message_templates')
                    .select('*')
                    .eq('treatment_type', form.treatment_type)
                    .eq('is_active', true)

                if (templates && templates.length > 0) {
                    const treatmentDate = new Date(form.treatment_date)
                    const messagesToInsert = templates.map((template: MessageTemplate) => ({
                        treatment_id: treatment.id,
                        patient_id: form.patient_id,
                        clinic_id: clinicId,
                        message_type: template.message_type,
                        message_text: template.template_text.replace(/{patient_name}/g, patientName),
                        direction: 'outbound',
                        status: 'pending',
                        scheduled_at: addHours(treatmentDate, template.delay_hours).toISOString(),
                    }))
                    await supabase.from('messages').insert(messagesToInsert)
                }

                setShowModal(false)
                setForm({
                    patient_id: '',
                    doctor_id: '',
                    treatment_type: '',
                    treatment_name: '',
                    product_used: '',
                    amount: '',
                    treatment_date: '',
                    next_session_date: '',
                    notes: '',
                })
                fetchTreatments()
            }
        } finally {
            setSaving(false)
        }
    }

    const filteredTreatments = search
        ? treatments.filter(
            (t) =>
                (t as any).patient?.name?.toLowerCase().includes(search.toLowerCase()) ||
                t.treatment_type.toLowerCase().includes(search.toLowerCase())
        )
        : treatments

    return (
        <>
            <TopBar title="İşlemler" subtitle="Uygulanan tedavileri yönetin" />

            <div className="p-6 space-y-5">
                {/* Toolbar */}
                <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
                    <div className="relative flex-1 max-w-sm">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input
                            type="text"
                            placeholder="İşlem ara..."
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
                        Yeni İşlem Kaydet
                    </button>
                </div>

                {/* Table */}
                <div className="card overflow-hidden">
                    <table className="w-full table-hover">
                        <thead>
                            <tr className="bg-slate-50 border-b border-slate-200">
                                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-5 py-3.5">Hasta</th>
                                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-5 py-3.5">İşlem Türü</th>
                                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-5 py-3.5 hidden md:table-cell">Doktor</th>
                                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-5 py-3.5 hidden lg:table-cell">Tarih</th>
                                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-5 py-3.5">Durum</th>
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
                                        <td className="px-5 py-4"><div className="h-4 bg-slate-100 rounded animate-pulse w-24" /></td>
                                        <td className="px-5 py-4 hidden md:table-cell"><div className="h-4 bg-slate-100 rounded animate-pulse w-20" /></td>
                                        <td className="px-5 py-4 hidden lg:table-cell"><div className="h-4 bg-slate-100 rounded animate-pulse w-28" /></td>
                                        <td className="px-5 py-4"><div className="h-5 bg-slate-100 rounded-full animate-pulse w-16" /></td>
                                    </tr>
                                ))
                            ) : filteredTreatments.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="px-5 py-16 text-center">
                                        <Stethoscope className="w-12 h-12 text-slate-200 mx-auto mb-3" />
                                        <p className="text-slate-400 font-medium">İşlem bulunamadı</p>
                                        <p className="text-slate-300 text-sm mt-1">Yeni bir işlem kaydetmek için yukarıdaki butona tıklayın</p>
                                    </td>
                                </tr>
                            ) : (
                                filteredTreatments.map((t) => (
                                    <tr key={t.id} className="hover:bg-slate-50 transition-colors">
                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-teal-500 to-blue-500 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                                                    {(t as any).patient?.name?.charAt(0) ?? '?'}
                                                </div>
                                                <div>
                                                    <p className="text-sm font-semibold text-slate-800">{(t as any).patient?.name ?? '-'}</p>
                                                    <p className="text-xs text-slate-400 lg:hidden flex items-center gap-1">
                                                        <Clock className="w-3 h-3" />
                                                        {formatDateTime(t.treatment_date)}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-5 py-4">
                                            <div>
                                                <p className="text-sm font-medium text-slate-700">{t.treatment_type}</p>
                                                {t.treatment_name && <p className="text-xs text-slate-400">{t.treatment_name}</p>}
                                            </div>
                                        </td>
                                        <td className="px-5 py-4 hidden md:table-cell">
                                            <span className="text-sm text-slate-600 flex items-center gap-1.5">
                                                <User className="w-3.5 h-3.5 text-slate-400" />
                                                {(t as any).doctor?.name ?? '-'}
                                            </span>
                                        </td>
                                        <td className="px-5 py-4 hidden lg:table-cell">
                                            <span className="text-sm text-slate-500 flex items-center gap-1.5">
                                                <Clock className="w-3.5 h-3.5 text-slate-400" />
                                                {formatDateTime(t.treatment_date)}
                                            </span>
                                        </td>
                                        <td className="px-5 py-4">
                                            <StatusBadge status={t.status} type="treatment" />
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* New Treatment Modal */}
            {showModal && (
                <div className="fixed inset-0 modal-overlay z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg animate-fade-in-up max-h-[90vh] flex flex-col">
                        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 flex-shrink-0">
                            <h3 className="text-lg font-bold text-slate-800">Yeni İşlem Kaydet</h3>
                            <button onClick={() => setShowModal(false)} className="w-8 h-8 rounded-lg hover:bg-slate-100 flex items-center justify-center transition-colors">
                                <X className="w-4 h-4 text-slate-500" />
                            </button>
                        </div>
                        <div className="px-6 py-4 space-y-4 overflow-y-auto flex-1">
                            {/* Patient */}
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                                    Hasta <span className="text-red-500">*</span>
                                </label>
                                <select
                                    value={form.patient_id}
                                    onChange={(e) => setForm({ ...form, patient_id: e.target.value })}
                                    className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                                >
                                    <option value="">Hasta seçin...</option>
                                    {patients.map((p) => (
                                        <option key={p.id} value={p.id}>{p.name}</option>
                                    ))}
                                </select>
                            </div>

                            {/* Doctor */}
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">Doktor</label>
                                <select
                                    value={form.doctor_id}
                                    onChange={(e) => setForm({ ...form, doctor_id: e.target.value })}
                                    className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                                >
                                    <option value="">Doktor seçin...</option>
                                    {doctors.map((d) => (
                                        <option key={d.id} value={d.id}>{d.name}</option>
                                    ))}
                                </select>
                            </div>

                            {/* Treatment Type */}
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                                    İşlem Türü <span className="text-red-500">*</span>
                                </label>
                                <select
                                    value={form.treatment_type}
                                    onChange={(e) => setForm({ ...form, treatment_type: e.target.value })}
                                    className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                                >
                                    <option value="">İşlem türü seçin...</option>
                                    {TREATMENT_TYPES.map((type) => (
                                        <option key={type} value={type}>{type}</option>
                                    ))}
                                </select>
                            </div>

                            {/* Treatment Name */}
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">İşlem Adı</label>
                                <input
                                    type="text"
                                    value={form.treatment_name}
                                    onChange={(e) => setForm({ ...form, treatment_name: e.target.value })}
                                    placeholder="Örn: Üst dudak dolgusu"
                                    className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                {/* Product Used */}
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Kullanılan Ürün</label>
                                    <input
                                        type="text"
                                        value={form.product_used}
                                        onChange={(e) => setForm({ ...form, product_used: e.target.value })}
                                        placeholder="Ürün adı"
                                        className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    />
                                </div>
                                {/* Amount */}
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Miktar (ml/ünite)</label>
                                    <input
                                        type="number"
                                        value={form.amount}
                                        onChange={(e) => setForm({ ...form, amount: e.target.value })}
                                        placeholder="0.5"
                                        step="0.1"
                                        className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    />
                                </div>
                            </div>

                            {/* Treatment Date */}
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                                    İşlem Tarihi <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="datetime-local"
                                    value={form.treatment_date}
                                    onChange={(e) => setForm({ ...form, treatment_date: e.target.value })}
                                    className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                />
                            </div>

                            {/* Next Session Date */}
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">Sonraki Seans Tarihi</label>
                                <input
                                    type="date"
                                    value={form.next_session_date}
                                    onChange={(e) => setForm({ ...form, next_session_date: e.target.value })}
                                    className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                />
                            </div>

                            {/* Notes */}
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">Notlar</label>
                                <textarea
                                    value={form.notes}
                                    onChange={(e) => setForm({ ...form, notes: e.target.value })}
                                    placeholder="İşlem hakkında notlar..."
                                    rows={3}
                                    className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                                />
                            </div>

                            {form.treatment_type && (
                                <div className="p-3 bg-blue-50 rounded-xl border border-blue-100">
                                    <p className="text-xs text-blue-700 font-medium">
                                        💬 Bu işlem türü için aktif mesaj şablonları varsa, otomatik takip mesajları planlanacak.
                                    </p>
                                </div>
                            )}
                        </div>
                        <div className="flex gap-3 px-6 py-4 border-t border-slate-100 flex-shrink-0">
                            <button
                                onClick={() => setShowModal(false)}
                                className="flex-1 px-4 py-2.5 text-sm font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
                            >
                                İptal
                            </button>
                            <button
                                onClick={handleSave}
                                disabled={!form.patient_id || !form.treatment_type || !form.treatment_date || saving}
                                className={cn(
                                    'flex-1 px-4 py-2.5 text-sm font-semibold text-white rounded-xl transition-colors',
                                    !form.patient_id || !form.treatment_type || !form.treatment_date || saving
                                        ? 'bg-blue-300 cursor-not-allowed'
                                        : 'bg-blue-600 hover:bg-blue-700'
                                )}
                            >
                                {saving ? 'Kaydediliyor...' : 'Kaydet & Mesajları Planla'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    )
}
