'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
    LayoutDashboard,
    Users,
    Stethoscope,
    MessageSquare,
    AlertTriangle,
    FileText,
    Settings,
    Heart,
    ChevronRight,
} from 'lucide-react'
import { cn } from '@/lib/utils'

const navItems = [
    {
        href: '/dashboard',
        label: 'Ana Sayfa',
        icon: LayoutDashboard,
    },
    {
        href: '/dashboard/hastalar',
        label: 'Hastalar',
        icon: Users,
    },
    {
        href: '/dashboard/islemler',
        label: 'İşlemler',
        icon: Stethoscope,
    },
    {
        href: '/dashboard/mesajlar',
        label: 'Mesajlar',
        icon: MessageSquare,
    },
    {
        href: '/dashboard/uyarilar',
        label: 'Uyarılar',
        icon: AlertTriangle,
    },
    {
        href: '/dashboard/sablonlar',
        label: 'Mesaj Şablonları',
        icon: FileText,
    },
    {
        href: '/dashboard/ayarlar',
        label: 'Ayarlar',
        icon: Settings,
    },
]

export default function Sidebar() {
    const pathname = usePathname()

    return (
        <aside className="flex flex-col w-64 min-h-screen sidebar">
            {/* Logo */}
            <div className="flex items-center gap-3 px-6 py-6 border-b border-blue-500/30">
                <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center shadow-lg">
                    <Heart className="w-5 h-5 text-white" fill="currentColor" />
                </div>
                <div>
                    <h1 className="text-white font-bold text-base leading-tight">AestheticSim</h1>
                    <p className="text-blue-200 text-xs">Klinik Yönetimi</p>
                </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
                {navItems.map((item) => {
                    const Icon = item.icon
                    const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href))
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={cn(
                                'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group relative',
                                isActive
                                    ? 'bg-white/20 text-white shadow-md'
                                    : 'text-blue-100 hover:bg-white/10 hover:text-white'
                            )}
                        >
                            <Icon
                                className={cn(
                                    'w-5 h-5 flex-shrink-0 transition-transform duration-200',
                                    isActive ? 'text-white' : 'text-blue-200 group-hover:text-white'
                                )}
                            />
                            <span className="flex-1">{item.label}</span>
                            {isActive && (
                                <ChevronRight className="w-4 h-4 text-white/60" />
                            )}
                        </Link>
                    )
                })}
            </nav>

            {/* Bottom info */}
            <div className="px-4 py-4 border-t border-blue-500/30">
                <div className="bg-white/10 rounded-xl p-3">
                    <p className="text-blue-100 text-xs font-medium">Estetik Klinik</p>
                    <p className="text-blue-200 text-xs mt-0.5 opacity-70">v1.0.0 · Module 2</p>
                </div>
            </div>
        </aside>
    )
}
