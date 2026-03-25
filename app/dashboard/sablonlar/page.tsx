'use client'

import { useEffect, useState, useCallback } from 'react'
import {
    FileText,
    Plus,
    Edit3,
    Check,
    X,
    ToggleLeft,
    ToggleRight,
} from 'lucide-react'
import TopBar from '@/components/TopBar'
import { supabase } from '@/lib/supabase'
import { MessageTemplate, TREATMENT_TYPES } from '@/lib/database.types'
import { cn } from '@/lib/utils'

export default function SablonlarPage() {
    const [templates, setTemplates] = useState<MessageTemplate[]>([])
    const [loading, setLoading] = useState(true)
    const [editingId, setEditingId] = useState<string | null>(null)
    const [editForm, setEditForm] = useState<Partial<MessageTemplate>>({})
    const [showAddModal, setShowAddModal] = useState(false)
    const [saving, setSaving] = useState(false)
    const [newTemplate, setNewTemplate] = useState({
        treatment_type: '',
        message_type: '',
        template_text: '',
        delay_hours: 2,
    })
    const [clinicId, setClinicId] = useState<string>('')
    const [filterType, setFilterType] = useState<string>('Tümü')

    useEffect(() => {
        fetchClinicId()
        fetchTemplates()
    }, [])

    async function fetchClinicId() {
        const { data } = await supabase.from('clinics').select('id').limit(1).single()
        if (data) setClinicId(data.id)
    }

    const fetchTemplates = useCallback(async () => {
        setLoading(true)
        const { data } = await supabase
            .from('message_templates')
            .select('*')
            .order('treatment_type')
            .order('delay_hours')
        if (data) setTemplates(data)
        setLoading(false)
    }, [])

    async function toggleActive(id: string, current: boolean) {
        await supabase.from('message_templates').update({ is_active: !current }).eq('id', id)
        fetchTemplates()
    }

    function startEdit(template: MessageTemplate) {
        setEditingId(template.id)
        setEditForm({ template_text: template.template_text, delay_hours: template.delay_hours })
    }

    async function saveEdit(id: string) {
        setSaving(true)
        await supabase.from('message_templates').update(editForm).eq('id', id)
        setEditingId(null)
        fetchTemplates()
        setSaving(false)
    }

    async function addTemplate() {
        if (!newTemplate.treatment_type || !newTemplate.message_type || !newTemplate.template_text) return
        setSaving(true)
        await supabase.from('message_templates').insert({
            ...newTemplate,
            clinic_id: clinicId || null,
            is_active: true,
        })
        setShowAddModal(false)
        setNewTemplate({ treatment_type: '', message_type: '', template_text: '', delay_hours: 2 })
        fetchTemplates()
        setSaving(false)
    }

    const allTypes = ['Tümü', ...Array.from(new Set(templates.map((t) => t.treatment_type)))]
    const filtered = filterType === 'Tümü' ? templates : templates.filter((t) => t.treatment_type === filterType)

    const grouped = filtered.reduce<Record<string, MessageTemplate[]>>((acc, t) => {
        if (!acc[t.treatment_type]) acc[t.treatment_type] = []
        acc[t.treatment_type].push(t)
        return acc
    }, {})

    return (
        <>
            <TopBar title="Mesaj Şablonları" subtitle="Otomatik takip mesajlarını düzenleyin" />

            <div className="p-6 space-y-5">
                {/* Toolbar */}
                <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
                    <div className="flex items-center gap-2 flex-wrap">
                        {allTypes.map((type) => (
                            <button
                                key={type}
                                onClick={() => setFilterType(type)}
                                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${filterType === type
                                    ? 'bg-blue-600 text-white shadow-md'
                                    : 'bg-white text-slate-600 border border-slate-200 hover:border-blue-300 hover:text-blue-600'
                                    }`}
                            >
                                {type}
                            </button>
                        ))}
                    </div>
                    <button
                        onClick={() => setShowAddModal(true)}
                        className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl transition-colors shadow-md shadow-blue-200"
                    >
                        <Plus className="w-4 h-4" />
                        Yeni Şablon
                    </button>
                </div>

                {/* Templates by group */}
                {loading ? (
                    <div className="space-y-4">
                        {Array.from({ length: 3 }).map((_, i) => (
                            <div key={i} className="card p-5">
                                <div className="h-5 bg-slate-200 rounded animate-pulse w-32 mb-4" />
                                <div className="space-y-3">
                                    {Array.from({ length: 2 }).map((_, j) => (
                                        <div key={j} className="h-16 bg-slate-100 rounded-xl animate-pulse" />
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                ) : Object.keys(grouped).length === 0 ? (
                    <div className="card py-20 text-center">
                        <FileText className="w-12 h-12 text-slate-200 mx-auto mb-3" />
                        <p className="text-slate-400 font-medium">Şablon bulunamadı</p>
                        <p className="text-slate-300 text-sm mt-1">Yeni şablon eklemek için butona tıklayın</p>
                    </div>
                ) : (
                    Object.entries(grouped).map(([type, typeTemplates]) => (
                        <div key={type} className="card overflow-hidden">
                            <div className="px-5 py-3.5 bg-gradient-to-r from-blue-50 to-teal-50 border-b border-slate-100 flex items-center gap-2">
                                <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center">
                                    <FileText className="w-3.5 h-3.5 text-white" />
                                </div>
                                <h3 className="font-bold text-slate-800">{type}</h3>
                                <span className="ml-1 text-xs text-slate-500">({typeTemplates.length} şablon)</span>
                            </div>
                            <div className="divide-y divide-slate-100">
                                {typeTemplates.map((template) => (
                                    <div key={template.id} className="p-5 hover:bg-slate-50 transition-colors">
                                        <div className="flex items-start gap-4">
                                            <div className="flex-1">
                                                <div className="flex items-center gap-2 mb-2">
                                                    <span className="px-2.5 py-0.5 bg-blue-100 text-blue-700 text-xs font-semibold rounded-full">
                                                        {template.message_type}
                                                    </span>
                                                    <span className="px-2.5 py-0.5 bg-slate-100 text-slate-600 text-xs font-semibold rounded-full">
                                                        {template.delay_hours < 24
                                                            ? `${template.delay_hours} saat sonra`
                                                            : `${Math.round(template.delay_hours / 24)} gün sonra`}
                                                    </span>
                                                </div>

                                                {editingId === template.id ? (
                                                    <div className="space-y-2 mt-2">
                                                        <textarea
                                                            value={editForm.template_text ?? ''}
                                                            onChange={(e) => setEditForm({ ...editForm, template_text: e.target.value })}
                                                            rows={3}
                                                            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                                                        />
                                                        <div className="flex items-center gap-2">
                                                            <label className="text-xs text-slate-600 font-medium">Gecikme (saat):</label>
                                                            <input
                                                                type="number"
                                                                value={editForm.delay_hours ?? 0}
                                                                onChange={(e) => setEditForm({ ...editForm, delay_hours: parseInt(e.target.value) })}
                                                                className="w-20 px-2 py-1 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                            />
                                                        </div>
                                                        <div className="flex gap-2 mt-2">
                                                            <button
                                                                onClick={() => saveEdit(template.id)}
                                                                disabled={saving}
                                                                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                                                            >
                                                                <Check className="w-3.5 h-3.5" />
                                                                {saving ? 'Kaydediliyor...' : 'Kaydet'}
                                                            </button>
                                                            <button
                                                                onClick={() => setEditingId(null)}
                                                                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-slate-100 text-slate-600 rounded-lg hover:bg-slate-200 transition-colors"
                                                            >
                                                                <X className="w-3.5 h-3.5" />
                                                                İptal
                                                            </button>
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <p className="text-sm text-slate-600 leading-relaxed mt-1 bg-slate-50 rounded-xl p-3 font-mono">
                                                        {template.template_text}
                                                    </p>
                                                )}
                                            </div>
                                            <div className="flex items-center gap-2 flex-shrink-0">
                                                {editingId !== template.id && (
                                                    <button
                                                        onClick={() => startEdit(template)}
                                                        className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-blue-100 hover:text-blue-600 flex items-center justify-center transition-colors"
                                                    >
                                                        <Edit3 className="w-3.5 h-3.5" />
                                                    </button>
                                                )}
                                                <button
                                                    onClick={() => toggleActive(template.id, template.is_active)}
                                                    className={cn(
                                                        'flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors',
                                                        template.is_active
                                                            ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'
                                                            : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                                                    )}
                                                >
                                                    {template.is_active ? (
                                                        <><ToggleRight className="w-4 h-4" /> Aktif</>
                                                    ) : (
                                                        <><ToggleLeft className="w-4 h-4" /> Pasif</>
                                                    )}
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Add Template Modal */}
            {showAddModal && (
                <div className="fixed inset-0 modal-overlay z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md animate-fade-in-up">
                        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
                            <h3 className="text-lg font-bold text-slate-800">Yeni Şablon Ekle</h3>
                            <button onClick={() => setShowAddModal(false)} className="w-8 h-8 rounded-lg hover:bg-slate-100 flex items-center justify-center">
                                <X className="w-4 h-4 text-slate-500" />
                            </button>
                        </div>
                        <div className="px-6 py-4 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                                    İşlem Türü <span className="text-red-500">*</span>
                                </label>
                                <select
                                    value={newTemplate.treatment_type}
                                    onChange={(e) => setNewTemplate({ ...newTemplate, treatment_type: e.target.value })}
                                    className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                                >
                                    <option value="">İşlem türü seçin...</option>
                                    {TREATMENT_TYPES.map((type) => (
                                        <option key={type} value={type}>{type}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                                    Mesaj Türü <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    value={newTemplate.message_type}
                                    onChange={(e) => setNewTemplate({ ...newTemplate, message_type: e.target.value })}
                                    placeholder="Örn: followup_2h, followup_24h, followup_3d"
                                    className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                                    Gecikme Süresi (saat) <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="number"
                                    value={newTemplate.delay_hours}
                                    onChange={(e) => setNewTemplate({ ...newTemplate, delay_hours: parseInt(e.target.value) })}
                                    min="1"
                                    className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                                <p className="text-xs text-slate-400 mt-1">2h=2, 24h=24, 3d=72, 7d=168</p>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                                    Şablon Metni <span className="text-red-500">*</span>
                                </label>
                                <textarea
                                    value={newTemplate.template_text}
                                    onChange={(e) => setNewTemplate({ ...newTemplate, template_text: e.target.value })}
                                    placeholder="Merhaba {patient_name}, işleminizden sonra nasılsınız?..."
                                    rows={4}
                                    className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                                />
                                <p className="text-xs text-slate-400 mt-1">Hasta adı için <code className="bg-slate-100 px-1 rounded">{'{patient_name}'}</code> kullanın</p>
                            </div>
                        </div>
                        <div className="flex gap-3 px-6 py-4 border-t border-slate-100">
                            <button onClick={() => setShowAddModal(false)} className="flex-1 px-4 py-2.5 text-sm font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors">
                                İptal
                            </button>
                            <button
                                onClick={addTemplate}
                                disabled={!newTemplate.treatment_type || !newTemplate.message_type || !newTemplate.template_text || saving}
                                className={cn(
                                    'flex-1 px-4 py-2.5 text-sm font-semibold text-white rounded-xl transition-colors',
                                    !newTemplate.treatment_type || !newTemplate.message_type || !newTemplate.template_text || saving
                                        ? 'bg-blue-300 cursor-not-allowed'
                                        : 'bg-blue-600 hover:bg-blue-700'
                                )}
                            >
                                {saving ? 'Ekleniyor...' : 'Şablon Ekle'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    )
}
