'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useSidebar } from '@/contexts/SidebarContext';
import {
    LayoutDashboard,
    ArrowDownCircle,
    ArrowUpCircle,
    FileBarChart,
    Settings,
    Wallet,
    LogOut,
    AlertTriangle,
    AlertCircle,
    ChevronLeft,
    ChevronRight,
    User,
} from 'lucide-react';
import { getContasPagar } from '@/lib/database';
import { supabase } from '@/lib/supabase';
import { ContaPagar } from '@/types';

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
    const { isCollapsed, toggleSidebar } = useSidebar();
    const [alertas, setAlertas] = useState<{ urgentes: ContaPagar[], avisos: ContaPagar[] }>({ urgentes: [], avisos: [] });
    const [userName, setUserName] = useState<string>('');

    // Carregar nome do usuário
    useEffect(() => {
        const loadUserProfile = async () => {
            if (!user) return;

            const { data } = await supabase
                .from('profiles')
                .select('nome')
                .eq('id', user.id)
                .single();

            if (data?.nome) {
                setUserName(data.nome);
            }
        };

        loadUserProfile();
    }, [user]);

    useEffect(() => {
        const carregarAlertas = async () => {
            try {
                const contas = await getContasPagar();
                const hoje = new Date();
                hoje.setHours(0, 0, 0, 0);

                const em5Dias = new Date(hoje);
                em5Dias.setDate(hoje.getDate() + 5);

                const urgentes: ContaPagar[] = [];
                const avisos: ContaPagar[] = [];

                contas.forEach(conta => {
                    if (conta.pago) return;

                    const vencimento = new Date(conta.vencimento);
                    vencimento.setHours(0, 0, 0, 0);

                    if (vencimento <= hoje) {
                        urgentes.push(conta);
                    } else if (vencimento <= em5Dias) {
                        avisos.push(conta);
                    }
                });

                setAlertas({ urgentes, avisos });
            } catch (error) {
                console.error('Erro ao carregar alertas:', error);
            }
        };

        if (user) {
            carregarAlertas();
            const interval = setInterval(carregarAlertas, 5 * 60 * 1000);
            return () => clearInterval(interval);
        }
    }, [user]);

    // Atualizar variável CSS quando sidebar muda
    useEffect(() => {
        document.documentElement.style.setProperty('--sidebar-width', isCollapsed ? '80px' : '256px');
    }, [isCollapsed]);

    const handleLogout = async () => {
        await signOut();
    };

    const totalAlertas = alertas.urgentes.length + alertas.avisos.length;
    const displayName = userName || user?.email || 'Usuário';

    return (
        <aside
            className={`fixed left-0 top-0 z-40 h-screen bg-gradient-to-b from-slate-900 to-slate-800 text-white shadow-xl overflow-y-auto transition-all duration-300 ${isCollapsed ? 'w-20' : 'w-64'
                }`}
        >
            {/* Toggle Button */}
            <button
                onClick={toggleSidebar}
                className="absolute -right-3 top-7 z-50 flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500 text-white shadow-lg transition-all hover:bg-emerald-600"
            >
                {isCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
            </button>

            {/* Logo */}
            <div className={`flex h-20 items-center justify-center border-b border-slate-700 ${isCollapsed ? 'px-2' : 'px-4'}`}>
                {isCollapsed ? (
                    <div className="rounded-xl bg-gradient-to-br from-emerald-400 to-cyan-500 p-2">
                        <Wallet className="h-6 w-6 text-white" />
                    </div>
                ) : (
                    <div className="flex items-center gap-3">
                        <div className="rounded-xl bg-gradient-to-br from-emerald-400 to-cyan-500 p-2">
                            <Wallet className="h-6 w-6 text-white" />
                        </div>
                        <div>
                            <h1 className="text-xl font-bold">Cadu</h1>
                            <p className="text-xs text-slate-400">Financeiro</p>
                        </div>
                    </div>
                )}
            </div>

            {/* Navigation */}
            <nav className="mt-6 px-4">
                <ul className="space-y-2">
                    {menuItems.map((item) => {
                        const isActive = pathname === item.href ||
                            (item.href !== '/' && pathname.startsWith(item.href));
                        const Icon = item.icon;

                        return (
                            <li key={item.href} title={isCollapsed ? item.label : ''}>
                                <Link
                                    href={item.href}
                                    className={`flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-all duration-200 ${isActive
                                        ? 'bg-gradient-to-r from-emerald-500/20 to-cyan-500/20 text-emerald-400 shadow-lg shadow-emerald-500/10'
                                        : 'text-slate-300 hover:bg-slate-700/50 hover:text-white'
                                        } ${isCollapsed ? 'justify-center' : ''}`}
                                >
                                    <Icon className={`h-5 w-5 ${isActive ? 'text-emerald-400' : ''} flex-shrink-0`} />
                                    {!isCollapsed && item.label}
                                </Link>
                            </li>
                        );
                    })}
                </ul>
            </nav>

            {/* User & Logout */}
            <div className={`absolute bottom-6 left-0 right-0 px-4 space-y-3 ${isCollapsed ? 'items-center' : ''}`}>
                {!isCollapsed && (
                    <>
                        {/* User Info */}
                        <div className="rounded-lg bg-slate-700/30 p-3">
                            <div className="flex items-center gap-2">
                                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-cyan-500">
                                    <User className="h-4 w-4 text-white" />
                                </div>
                                <p className="text-sm font-medium text-slate-200 truncate flex-1">
                                    {displayName}
                                </p>
                            </div>
                        </div>

                        {/* Logout Button */}
                        <button
                            onClick={handleLogout}
                            className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium text-slate-300 transition-all hover:bg-red-500/20 hover:text-red-400"
                        >
                            <LogOut className="h-5 w-5" />
                            Sair
                        </button>
                    </>
                )}

                {isCollapsed && (
                    <button
                        onClick={handleLogout}
                        title="Sair"
                        className="flex w-full items-center justify-center rounded-lg px-4 py-3 text-sm font-medium text-slate-300 transition-all hover:bg-red-500/20 hover:text-red-400"
                    >
                        <LogOut className="h-5 w-5" />
                    </button>
                )}

                {/* Version */}
                {!isCollapsed && (
                    <div className="text-center">
                        <p className="text-xs text-slate-500">© 2025 Cadu Financeiro v1.0</p>
                    </div>
                )}
            </div>
        </aside>
    );
}
