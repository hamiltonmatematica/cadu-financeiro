'use client';

import {
    BarChart as RechartsBar,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
} from 'recharts';
import { formatCurrency } from '@/lib/utils';

interface BarChartProps {
    data: { mes: string; pagar: number; receber: number }[];
}

export default function BarChartMensal({ data }: BarChartProps) {
    const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number; dataKey: string }>; label?: string }) => {
        if (active && payload && payload.length) {
            return (
                <div className="rounded-lg bg-white px-4 py-3 shadow-lg">
                    <p className="mb-2 font-medium text-slate-800">{label}</p>
                    {payload.map((item, idx) => (
                        <p key={idx} className={item.dataKey === 'receber' ? 'text-emerald-600' : 'text-rose-600'}>
                            {item.dataKey === 'receber' ? 'Receber: ' : 'Pagar: '}
                            {formatCurrency(item.value)}
                        </p>
                    ))}
                </div>
            );
        }
        return null;
    };

    return (
        <ResponsiveContainer width="100%" height="100%">
            <RechartsBar
                data={data}
                margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                barCategoryGap="20%"
            >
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
                <Legend
                    formatter={(value) => (
                        <span className="text-sm text-slate-600">
                            {value === 'receber' ? 'A Receber' : 'A Pagar'}
                        </span>
                    )}
                />
                <Bar
                    dataKey="receber"
                    fill="url(#colorReceber)"
                    radius={[4, 4, 0, 0]}
                    animationDuration={800}
                />
                <Bar
                    dataKey="pagar"
                    fill="url(#colorPagar)"
                    radius={[4, 4, 0, 0]}
                    animationDuration={800}
                />
                <defs>
                    <linearGradient id="colorReceber" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#10b981" stopOpacity={1} />
                        <stop offset="100%" stopColor="#059669" stopOpacity={1} />
                    </linearGradient>
                    <linearGradient id="colorPagar" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#f43f5e" stopOpacity={1} />
                        <stop offset="100%" stopColor="#e11d48" stopOpacity={1} />
                    </linearGradient>
                </defs>
            </RechartsBar>
        </ResponsiveContainer>
    );
}
