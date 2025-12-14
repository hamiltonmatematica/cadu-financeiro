'use client';

import { PieChart as RechartsPie, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { formatCurrency } from '@/lib/utils';

interface PieChartProps {
    data: { nome: string; valor: number; cor: string }[];
}

export default function PieChartCategoria({ data }: PieChartProps) {
    if (data.length === 0) {
        return (
            <div className="flex h-full items-center justify-center">
                <p className="text-slate-400">Sem dados para exibir</p>
            </div>
        );
    }

    const CustomTooltip = ({ active, payload }: { active?: boolean; payload?: Array<{ payload: { nome: string; valor: number } }> }) => {
        if (active && payload && payload.length) {
            return (
                <div className="rounded-lg bg-white px-4 py-2 shadow-lg">
                    <p className="font-medium text-slate-800">{payload[0].payload.nome}</p>
                    <p className="text-emerald-600">{formatCurrency(payload[0].payload.valor)}</p>
                </div>
            );
        }
        return null;
    };

    return (
        <ResponsiveContainer width="100%" height="100%">
            <RechartsPie>
                <Pie
                    data={data}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={2}
                    dataKey="valor"
                    nameKey="nome"
                    animationBegin={0}
                    animationDuration={800}
                >
                    {data.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.cor} stroke="white" strokeWidth={2} />
                    ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend
                    layout="vertical"
                    align="right"
                    verticalAlign="middle"
                    formatter={(value) => <span className="text-sm text-slate-600">{value}</span>}
                />
            </RechartsPie>
        </ResponsiveContainer>
    );
}
