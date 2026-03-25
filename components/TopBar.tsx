'use client'

import { Bell, Search } from 'lucide-react'

interface TopBarProps {
    title: string
    subtitle?: string
}

export default function TopBar({ title, subtitle }: TopBarProps) {
    return (
        <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between sticky top-0 z-10">
            <div>
                <h2 className="text-xl font-bold text-slate-800">{title}</h2>
                {subtitle && <p className="text-sm text-slate-500 mt-0.5">{subtitle}</p>}
            </div>

            <div className="flex items-center gap-3">
                {/* Search */}
                <div className="relative hidden md:flex items-center">
                    <Search className="absolute left-3 w-4 h-4 text-slate-400" />
                    <input
                        type="text"
                        placeholder="Ara..."
                        className="pl-9 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent w-52 transition-all"
                    />
                </div>

                {/* Notifications */}
                <button className="relative w-9 h-9 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center transition-colors">
                    <Bell className="w-5 h-5 text-slate-600" />
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full animate-pulse-ring" />
                </button>

                {/* User Avatar */}
                <div className="flex items-center gap-2">
                    <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-blue-500 to-teal-500 flex items-center justify-center text-white text-sm font-bold shadow-md">
                        K
                    </div>
                    <div className="hidden md:block">
                        <p className="text-sm font-semibold text-slate-700 leading-tight">Klinik Admin</p>
                        <p className="text-xs text-slate-500">Yönetici</p>
                    </div>
                </div>
            </div>
        </header>
    )
}
