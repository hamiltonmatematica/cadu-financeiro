'use client';

import { Bell, User } from 'lucide-react';
import { useState, useEffect } from 'react';
import { getContasPagar } from '@/lib/database';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { ContaPagar } from '@/types';
import { formatCurrency, formatDate } from '@/lib/utils';

interface HeaderProps {
    title: string;
    subtitle?: string;
}

export default function Header({ title, subtitle }: HeaderProps) {
    const { user } = useAuth();
    const [showNotifications, setShowNotifications] = useState(false);
    const [contasHoje, setContasHoje] = useState<ContaPagar[]>([]);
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

        // Escutar atualizações do perfil
        const handleProfileUpdate = () => {
            loadUserProfile();
        };

        window.addEventListener('profile-updated', handleProfileUpdate);
        return () => window.removeEventListener('profile-updated', handleProfileUpdate);
    }, [user]);

    useEffect(() => {
        const carregarContasHoje = async () => {
            try {
                const contas = await getContasPagar();
                const hoje = new Date();
                hoje.setHours(0, 0, 0, 0);

                const vencemHoje = contas.filter(conta => {
                    if (conta.pago) return false;
                    const vencimento = new Date(conta.vencimento);
                    vencimento.setHours(0, 0, 0, 0);
                    return vencimento <= hoje;
                });

                setContasHoje(vencemHoje);
            } catch (error) {
                console.error('Erro ao carregar contas:', error);
            }
        };

        carregarContasHoje();
        // Recarregar a cada 5 minutos
        const interval = setInterval(carregarContasHoje, 5 * 60 * 1000);
        return () => clearInterval(interval);
    }, []);

    // Fechar dropdown ao clicar fora
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            const target = event.target as HTMLElement;
            if (!target.closest('.notifications-dropdown')) {
                setShowNotifications(false);
            }
        };

        if (showNotifications) {
            document.addEventListener('mousedown', handleClickOutside);
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [showNotifications]);

    const displayName = userName || user?.email?.split('@')[0] || 'Usuário';

    return (
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200 bg-white/80 px-8 backdrop-blur-sm">
            <div>
                <h1 className="text-2xl font-bold text-slate-800">{title}</h1>
                {subtitle && <p className="text-sm text-slate-500">{subtitle}</p>}
            </div>

            <div className="flex items-center gap-4">
                {/* Notifications */}
                <div className="relative notifications-dropdown">
                    <button
                        onClick={() => setShowNotifications(!showNotifications)}
                        className="relative rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700"
                    >
                        <Bell className="h-5 w-5" />
                        {contasHoje.length > 0 && (
                            <span className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-xs font-bold text-white">
                                {contasHoje.length}
                            </span>
                        )}
                    </button>

                    {/* Dropdown */}
                    {showNotifications && (
                        <div className="absolute right-0 top-full mt-2 w-80 rounded-lg border border-slate-200 bg-white shadow-xl">
                            <div className="border-b border-slate-200 px-4 py-3">
                                <h3 className="font-semibold text-slate-800">
                                    Contas Vencendo Hoje ({contasHoje.length})
                                </h3>
                            </div>

                            <div className="max-h-96 overflow-y-auto">
                                {contasHoje.length === 0 ? (
                                    <div className="p-8 text-center text-slate-500">
                                        <Bell className="mx-auto h-12 w-12 text-slate-300 mb-2" />
                                        <p>Nenhuma conta vencendo hoje</p>
                                    </div>
                                ) : (
                                    <div className="divide-y divide-slate-100">
                                        {contasHoje.map((conta) => (
                                            <div key={conta.id} className="p-4 transition-colors hover:bg-slate-50">
                                                <div className="flex items-start justify-between gap-3">
                                                    <div className="flex-1 min-w-0">
                                                        <p className="font-medium text-slate-800 truncate">
                                                            {conta.descricao}
                                                        </p>
                                                        <p className="text-xs text-slate-500 mt-1">
                                                            Vencimento: {formatDate(conta.vencimento)}
                                                        </p>
                                                    </div>
                                                    <div className="text-right">
                                                        <p className="font-bold text-red-600">
                                                            {formatCurrency(Number(conta.valor))}
                                                        </p>
                                                        <span className="inline-block rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-700 mt-1">
                                                            Urgente
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {contasHoje.length > 0 && (
                                <div className="border-t border-slate-200 px-4 py-3">
                                    <a
                                        href="/contas-pagar"
                                        className="block text-center text-sm font-medium text-emerald-600 hover:text-emerald-700"
                                        onClick={() => setShowNotifications(false)}
                                    >
                                        Ver todas as contas →
                                    </a>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* User */}
                <button className="flex items-center gap-2 rounded-lg bg-slate-100 px-3 py-2 transition-colors hover:bg-slate-200">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-cyan-500">
                        <User className="h-4 w-4 text-white" />
                    </div>
                    <span className="hidden text-sm font-medium text-slate-700 md:block">{displayName}</span>
                </button>
            </div>
        </header>
    );
}
