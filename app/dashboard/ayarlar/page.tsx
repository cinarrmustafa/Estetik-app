'use client'

import { useEffect, useState } from 'react'
import { Settings, Save, Building2, Phone, MapPin, MessageSquare } from 'lucide-react'
import TopBar from '@/components/TopBar'
import { supabase } from '@/lib/supabase'
import { Clinic } from '@/lib/database.types'
import { cn } from '@/lib/utils'

export default function AyarlarPage() {
    const [clinic, setClinic] = useState<Clinic | null>(null)
    const [form, setForm] = useState({
        name: '',
        phone: '',
        whatsapp_phone: '',
        address: '',
    })
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [saved, setSaved] = useState(false)

    useEffect(() => {
        fetchClinic()
    }, [])

    async function fetchClinic() {
        const { data } = await supabase.from('clinics').select('*').limit(1).single()
        if (data) {
            setClinic(data)
            setForm({
                name: data.name ?? '',
                phone: data.phone ?? '',
                whatsapp_phone: data.whatsapp_phone ?? '',
                address: data.address ?? '',
            })
        }
        setLoading(false)
    }

    async function handleSave() {
        if (!form.name) return
        setSaving(true)
        if (clinic) {
            await supabase.from('clinics').update(form).eq('id', clinic.id)
        } else {
            await supabase.from('clinics').insert(form)
        }
        setSaving(false)
        setSaved(true)
        setTimeout(() => setSaved(false), 3000)
        fetchClinic()
    }

    return (
        <>
            <TopBar title="Ayarlar" subtitle="Klinik bilgilerini yönetin" />

            <div className="p-6 max-w-2xl space-y-6">
                {/* Clinic Settings */}
                <div className="card p-6">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center">
                            <Building2 className="w-5 h-5 text-blue-600" />
                        </div>
                        <div>
                            <h3 className="font-bold text-slate-800">Klinik Bilgileri</h3>
                            <p className="text-xs text-slate-500">Klinik adı ve iletişim bilgileri</p>
                        </div>
                    </div>

                    {loading ? (
                        <div className="space-y-4">
                            {Array.from({ length: 4 }).map((_, i) => (
                                <div key={i} className="h-12 bg-slate-100 rounded-xl animate-pulse" />
                            ))}
                        </div>
                    ) : (
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                                    Klinik Adı <span className="text-red-500">*</span>
                                </label>
                                <div className="relative">
                                    <Building2 className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                    <input
                                        type="text"
                                        value={form.name}
                                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                                        placeholder="Klinik adını girin"
                                        className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">Telefon</label>
                                <div className="relative">
                                    <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                    <input
                                        type="tel"
                                        value={form.phone}
                                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                                        placeholder="+90 XXX XXX XXXX"
                                        className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">WhatsApp Numarası</label>
                                <div className="relative">
                                    <MessageSquare className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                    <input
                                        type="tel"
                                        value={form.whatsapp_phone}
                                        onChange={(e) => setForm({ ...form, whatsapp_phone: e.target.value })}
                                        placeholder="+90 XXX XXX XXXX"
                                        className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">Adres</label>
                                <div className="relative">
                                    <MapPin className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
                                    <textarea
                                        value={form.address}
                                        onChange={(e) => setForm({ ...form, address: e.target.value })}
                                        placeholder="Klinik adresi..."
                                        rows={3}
                                        className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                                    />
                                </div>
                            </div>
                            <div className="pt-2">
                                <button
                                    onClick={handleSave}
                                    disabled={!form.name || saving}
                                    className={cn(
                                        'flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-xl transition-all',
                                        saved
                                            ? 'bg-emerald-600 text-white'
                                            : !form.name || saving
                                                ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                                                : 'bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-200'
                                    )}
                                >
                                    <Save className="w-4 h-4" />
                                    {saved ? 'Kaydedildi!' : saving ? 'Kaydediliyor...' : 'Kaydet'}
                                </button>
                            </div>
                        </div>
                    )}
                </div>

                {/* System Info */}
                <div className="card p-6">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center">
                            <Settings className="w-5 h-5 text-slate-500" />
                        </div>
                        <div>
                            <h3 className="font-bold text-slate-800">Sistem Bilgisi</h3>
                            <p className="text-xs text-slate-500">Platform ve sürüm detayları</p>
                        </div>
                    </div>
                    <div className="space-y-3">
                        {[
                            { label: 'Platform', value: 'AestheticSim' },
                            { label: 'Modül', value: 'Module 2 - WhatsApp Takip Botu' },
                            { label: 'Sürüm', value: '1.0.0' },
                            { label: 'Veritabanı', value: 'Supabase (PostgreSQL)' },
                            { label: 'WhatsApp Entegrasyonu', value: 'Yakında eklenecek' },
                        ].map(({ label, value }) => (
                            <div key={label} className="flex items-center justify-between py-2 border-b border-slate-100 last:border-0">
                                <span className="text-sm text-slate-500">{label}</span>
                                <span className="text-sm font-medium text-slate-700">{value}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </>
    )
}
