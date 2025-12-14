'use client';

import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
} from 'recharts';
import { formatCurrency } from '@/lib/utils';

interface LineChartProps {
    data: { mes: string; saldo: number }[];
}

export default function LineChartSaldo({ data }: LineChartProps) {
    const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number }>; label?: string }) => {
        if (active && payload && payload.length) {
            const value = payload[0].value;
            return (
                <div className="rounded-lg bg-white px-4 py-3 shadow-lg">
                    <p className="mb-1 font-medium text-slate-800">{label}</p>
                    <p className={value >= 0 ? 'text-emerald-600' : 'text-rose-600'}>
                        Saldo: {formatCurrency(value)}
                    </p>
                </div>
            );
        }
        return null;
    };

    return (
        <ResponsiveContainer width="100%" height="100%">
            <AreaChart
                data={data}
                margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
            >
                <defs>
                    <linearGradient id="colorSaldo" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#0ea5e9" stopOpacity={0.4} />
                        <stop offset="100%" stopColor="#0ea5e9" stopOpacity={0} />
                    </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis
                    dataKey="mes"
                    tick={{ fontSize: 12, fill: '#64748b' }}
                    tickLine={false}
                    axisLine={{ stroke: '#e2e8f0' }}
                />
                <YAxis
                    tick={{ fontSize: 12, fill: '#64748b' }}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(value) => `${(value / 1000).toFixed(0)}k`}
                />
                <Tooltip content={<CustomTooltip />} />
                <Area
                    type="monotone"
                    dataKey="saldo"
                    stroke="#0ea5e9"
                    strokeWidth={3}
                    fill="url(#colorSaldo)"
                    animationDuration={800}
                    dot={{ fill: '#0ea5e9', strokeWidth: 2, stroke: 'white', r: 4 }}
                    activeDot={{ fill: '#0ea5e9', strokeWidth: 2, stroke: 'white', r: 6 }}
                />
            </AreaChart>
        </ResponsiveContainer>
    );
}
