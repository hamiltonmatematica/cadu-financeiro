'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import {
    LayoutDashboard,
    ArrowDownCircle,
    ArrowUpCircle,
    FileBarChart,
    Settings,
    Wallet,
    LogOut,
} from 'lucide-react';

const menuItems = [
    { href: '/', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/contas-pagar', label: 'Contas a Pagar', icon: ArrowDownCircle },
    { href: '/contas-receber', label: 'Contas a Receber', icon: ArrowUpCircle },
    { href: '/relatorios', label: 'Relatórios', icon: FileBarChart },
    { href: '/configuracoes', label: 'Configurações', icon: Settings },
];

export default function Sidebar() {
    const pathname = usePathname();
    const { user, signOut } = useAuth();

    const handleLogout = async () => {
        await signOut();
    };

    return (
        <aside className="fixed left-0 top-0 z-40 h-screen w-64 bg-gradient-to-b from-slate-900 to-slate-800 text-white shadow-xl">
            {/* Logo */}
            <div className="flex h-20 items-center justify-center border-b border-slate-700">
                <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-gradient-to-br from-emerald-400 to-cyan-500 p-2">
                        <Wallet className="h-6 w-6 text-white" />
                    </div>
                    <div>
                        <h1 className="text-xl font-bold">Cadu</h1>
                        <p className="text-xs text-slate-400">Financeiro</p>
                    </div>
                </div>
            </div>

            {/* Navigation */}
            <nav className="mt-6 px-4">
                <ul className="space-y-2">
                    {menuItems.map((item) => {
                        const isActive = pathname === item.href ||
                            (item.href !== '/' && pathname.startsWith(item.href));
                        const Icon = item.icon;

                        return (
                            <li key={item.href}>
                                <Link
                                    href={item.href}
                                    className={`flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-all duration-200 ${isActive
                                        ? 'bg-gradient-to-r from-emerald-500/20 to-cyan-500/20 text-emerald-400 shadow-lg shadow-emerald-500/10'
                                        : 'text-slate-300 hover:bg-slate-700/50 hover:text-white'
                                        }`}
                                >
                                    <Icon className={`h-5 w-5 ${isActive ? 'text-emerald-400' : ''}`} />
                                    {item.label}
                                </Link>
                            </li>
                        );
                    })}
                </ul>
            </nav>

            {/* User & Logout */}
            <div className="absolute bottom-6 left-0 right-0 px-4 space-y-3">
                {/* User Info */}
                <div className="rounded-lg bg-slate-700/30 p-3">
                    <p className="text-sm font-medium text-slate-200 truncate">
                        {user?.email}
                    </p>
                </div>

                {/* Logout Button */}
                <button
                    onClick={handleLogout}
                    className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium text-slate-300 transition-all hover:bg-red-500/20 hover:text-red-400"
                >
                    <LogOut className="h-5 w-5" />
                    Sair
                </button>

                {/* Version */}
                <div className="text-center">
                    <p className="text-xs text-slate-500">© 2025 Cadu Financeiro v1.0</p>
                </div>
            </div>
        </aside>
    );
}
