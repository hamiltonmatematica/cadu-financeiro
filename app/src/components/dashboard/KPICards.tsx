'use client';

import { ArrowDownCircle, ArrowUpCircle, CheckCircle, DollarSign } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';

interface KPICardsProps {
    totalPagar: number;
    totalPago: number;
    totalReceber: number;
    totalRecebido: number;
}

export default function KPICards({ totalPagar, totalPago, totalReceber, totalRecebido }: KPICardsProps) {
    const cards = [
        {
            title: 'Total a Pagar',
            value: totalPagar,
            icon: ArrowDownCircle,
            gradient: 'from-rose-500 to-red-600',
            bgLight: 'bg-rose-50',
            textColor: 'text-rose-600',
        },
        {
            title: 'Total Pago',
            value: totalPago,
            icon: CheckCircle,
            gradient: 'from-emerald-500 to-green-600',
            bgLight: 'bg-emerald-50',
            textColor: 'text-emerald-600',
        },
        {
            title: 'Total a Receber',
            value: totalReceber,
            icon: ArrowUpCircle,
            gradient: 'from-cyan-500 to-blue-600',
            bgLight: 'bg-cyan-50',
            textColor: 'text-cyan-600',
        },
        {
            title: 'Total Recebido',
            value: totalRecebido,
            icon: DollarSign,
            gradient: 'from-violet-500 to-purple-600',
            bgLight: 'bg-violet-50',
            textColor: 'text-violet-600',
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
                            </div>

                            <div className="mt-4">
                                <p className="text-sm font-medium text-slate-500">{card.title}</p>
                                <p className={`mt-1 text-2xl font-bold ${card.textColor}`}>
                                    {formatCurrency(card.value)}
                                </p>
                            </div>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
