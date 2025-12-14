'use client';

import { ArrowDownCircle, ArrowUpCircle, Wallet, AlertTriangle, TrendingUp, TrendingDown } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';

interface KPICardsProps {
    totalPagar: number;
    totalReceber: number;
    saldoAtual: number;
    contasVencidas: number;
}

export default function KPICards({ totalPagar, totalReceber, saldoAtual, contasVencidas }: KPICardsProps) {
    const cards = [
        {
            title: 'Total a Pagar',
            value: totalPagar,
            icon: ArrowDownCircle,
            gradient: 'from-red-500 to-rose-600',
            bgLight: 'bg-red-50',
            textColor: 'text-red-600',
            trend: totalPagar > 0 ? <TrendingUp className="h-4 w-4" /> : null,
        },
        {
            title: 'Total a Receber',
            value: totalReceber,
            icon: ArrowUpCircle,
            gradient: 'from-emerald-500 to-green-600',
            bgLight: 'bg-emerald-50',
            textColor: 'text-emerald-600',
            trend: totalReceber > 0 ? <TrendingUp className="h-4 w-4" /> : null,
        },
        {
            title: 'Saldo Atual',
            value: saldoAtual,
            icon: Wallet,
            gradient: saldoAtual >= 0 ? 'from-blue-500 to-indigo-600' : 'from-orange-500 to-red-600',
            bgLight: saldoAtual >= 0 ? 'bg-blue-50' : 'bg-orange-50',
            textColor: saldoAtual >= 0 ? 'text-blue-600' : 'text-orange-600',
            trend: saldoAtual >= 0 ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />,
        },
        {
            title: 'Contas Vencidas',
            value: contasVencidas,
            icon: AlertTriangle,
            gradient: contasVencidas > 0 ? 'from-amber-500 to-orange-600' : 'from-slate-400 to-slate-500',
            bgLight: contasVencidas > 0 ? 'bg-amber-50' : 'bg-slate-50',
            textColor: contasVencidas > 0 ? 'text-amber-600' : 'text-slate-600',
            isCount: true,
        },
    ];

    return (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
            {cards.map((card) => {
                const Icon = card.icon;
                return (
                    <div
                        key={card.title}
                        className="group relative overflow-hidden rounded-2xl bg-white p-6 shadow-lg shadow-slate-200/50 transition-all duration-300 hover:shadow-xl hover:shadow-slate-200/80"
                    >
                        {/* Background decoration */}
                        <div className={`absolute -right-4 -top-4 h-24 w-24 rounded-full bg-gradient-to-br ${card.gradient} opacity-10 transition-transform duration-300 group-hover:scale-150`} />

                        <div className="relative">
                            <div className="flex items-center justify-between">
                                <div className={`rounded-xl ${card.bgLight} p-3`}>
                                    <Icon className={`h-6 w-6 ${card.textColor}`} />
                                </div>
                                {card.trend && (
                                    <div className={`flex items-center gap-1 rounded-full ${card.bgLight} px-2 py-1 text-xs font-medium ${card.textColor}`}>
                                        {card.trend}
                                    </div>
                                )}
                            </div>

                            <div className="mt-4">
                                <p className="text-sm font-medium text-slate-500">{card.title}</p>
                                <p className={`mt-1 text-2xl font-bold ${card.textColor}`}>
                                    {card.isCount ? card.value : formatCurrency(card.value)}
                                </p>
                            </div>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
