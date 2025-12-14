'use client';

import { useState, useEffect } from 'react';
import Header from '@/components/layout/Header';
import { Calendar, Download, FileSpreadsheet, FileText, Loader2 } from 'lucide-react';
import { getContasPagar, getContasReceber, getCategorias, getDashboardData } from '@/lib/database';
import { formatCurrency, MESES } from '@/lib/utils';
import { ContaPagar, ContaReceber, Categoria } from '@/types';

export default function RelatoriosPage() {
    const [loading, setLoading] = useState(true);
    const [anoSelecionado, setAnoSelecionado] = useState(2025);
    const [mesSelecionado, setMesSelecionado] = useState(new Date().getMonth() + 1);

    const [contasPagar, setContasPagar] = useState<ContaPagar[]>([]);
    const [contasReceber, setContasReceber] = useState<ContaReceber[]>([]);
    const [categoriasPagar, setCategoriasPagar] = useState<Categoria[]>([]);
    const [categoriasReceber, setCategoriasReceber] = useState<Categoria[]>([]);
    const [saldoAtual, setSaldoAtual] = useState(0);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            setLoading(true);
            const [pagar, receber, catPagar, catReceber, dashboard] = await Promise.all([
                getContasPagar(),
                getContasReceber(),
                getCategorias('pagar'),
                getCategorias('receber'),
                getDashboardData(),
            ]);
            setContasPagar(pagar);
            setContasReceber(receber);
            setCategoriasPagar(catPagar);
            setCategoriasReceber(catReceber);
            setSaldoAtual(dashboard.saldoAtual);
        } catch (error) {
            console.error('Erro ao carregar dados:', error);
        } finally {
            setLoading(false);
        }
    };

    // Calcular posição mensal
    const contasPagarMes = contasPagar.filter(c => {
        const data = new Date(c.vencimento);
        return data.getFullYear() === anoSelecionado && data.getMonth() + 1 === mesSelecionado;
    });

    const contasReceberMes = contasReceber.filter(c => {
        const data = new Date(c.vencimento);
        return data.getFullYear() === anoSelecionado && data.getMonth() + 1 === mesSelecionado;
    });

    const totalPagarMes = contasPagarMes.reduce((acc, c) => acc + Number(c.valor), 0);
    const totalReceberMes = contasReceberMes.reduce((acc, c) => acc + Number(c.valor), 0);
    const saldoMes = totalReceberMes - totalPagarMes;

    // Calcular evolução saldo
    const evolucaoSaldo = MESES.map((_, idx) => {
        const mesNum = idx + 1;
        const pagar = contasPagar
            .filter(c => new Date(c.vencimento).getMonth() + 1 === mesNum)
            .reduce((acc, c) => acc + Number(c.valor), 0);
        const receber = contasReceber
            .filter(c => new Date(c.vencimento).getMonth() + 1 === mesNum)
            .reduce((acc, c) => acc + Number(c.valor), 0);
        return receber - pagar;
    });

    let acumulado = 0;
    const saldoAcumulado = evolucaoSaldo.map(saldo => {
        acumulado += saldo;
        return acumulado;
    });

    const exportarExcel = () => {
        alert('Funcionalidade de exportação para Excel em desenvolvimento');
    };

    const exportarPDF = () => {
        alert('Funcionalidade de exportação para PDF em desenvolvimento');
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
            </div>
        );
    }

    return (
        <div className="min-h-screen">
            <Header
                title="Relatórios"
                subtitle="Visualize e exporte seus dados financeiros"
            />

            <div className="p-8">
                {/* Filtros */}
                <div className="mb-8 flex flex-wrap items-center gap-4 rounded-2xl bg-white p-6 shadow-lg">
                    <div className="flex items-center gap-3">
                        <Calendar className="h-5 w-5 text-slate-400" />
                        <span className="text-sm font-medium text-slate-600">Período:</span>
                    </div>

                    <select
                        value={mesSelecionado}
                        onChange={(e) => setMesSelecionado(Number(e.target.value))}
                        className="rounded-lg border border-slate-200 px-4 py-2 text-sm text-slate-700 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                    >
                        {MESES.map((mes, idx) => (
                            <option key={idx} value={idx + 1}>{mes}</option>
                        ))}
                    </select>

                    <select
                        value={anoSelecionado}
                        onChange={(e) => setAnoSelecionado(Number(e.target.value))}
                        className="rounded-lg border border-slate-200 px-4 py-2 text-sm text-slate-700 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                    >
                        <option value={2024}>2024</option>
                        <option value={2025}>2025</option>
                        <option value={2026}>2026</option>
                    </select>

                    <div className="ml-auto flex gap-2">
                        <button
                            onClick={exportarExcel}
                            className="flex items-center gap-2 rounded-lg bg-emerald-100 px-4 py-2 text-sm font-medium text-emerald-700 transition-colors hover:bg-emerald-200"
                        >
                            <FileSpreadsheet className="h-4 w-4" />
                            Exportar Excel
                        </button>
                        <button
                            onClick={exportarPDF}
                            className="flex items-center gap-2 rounded-lg bg-rose-100 px-4 py-2 text-sm font-medium text-rose-700 transition-colors hover:bg-rose-200"
                        >
                            <FileText className="h-4 w-4" />
                            Exportar PDF
                        </button>
                    </div>
                </div>

                {/* Resumo Mensal */}
                <div className="mb-8 rounded-2xl bg-white p-6 shadow-lg">
                    <h2 className="mb-6 text-lg font-semibold text-slate-800">
                        Posição Mensal - {MESES[mesSelecionado - 1]} {anoSelecionado}
                    </h2>

                    <div className="grid grid-cols-1 gap-6 md:grid-cols-4">
                        <div className="rounded-xl bg-gradient-to-br from-rose-500 to-red-600 p-6 text-white">
                            <p className="text-sm opacity-80">Contas a Pagar</p>
                            <p className="mt-2 text-3xl font-bold">{formatCurrency(totalPagarMes)}</p>
                            <p className="mt-1 text-sm opacity-70">{contasPagarMes.length} contas</p>
                        </div>

                        <div className="rounded-xl bg-gradient-to-br from-emerald-500 to-green-600 p-6 text-white">
                            <p className="text-sm opacity-80">Contas a Receber</p>
                            <p className="mt-2 text-3xl font-bold">{formatCurrency(totalReceberMes)}</p>
                            <p className="mt-1 text-sm opacity-70">{contasReceberMes.length} contas</p>
                        </div>

                        <div className={`rounded-xl p-6 text-white ${saldoMes >= 0 ? 'bg-gradient-to-br from-blue-500 to-indigo-600' : 'bg-gradient-to-br from-amber-500 to-orange-600'}`}>
                            <p className="text-sm opacity-80">Saldo do Mês</p>
                            <p className="mt-2 text-3xl font-bold">{formatCurrency(saldoMes)}</p>
                            <p className="mt-1 text-sm opacity-70">{saldoMes >= 0 ? 'Positivo' : 'Negativo'}</p>
                        </div>

                        <div className="rounded-xl bg-gradient-to-br from-slate-600 to-slate-700 p-6 text-white">
                            <p className="text-sm opacity-80">Saldo Acumulado</p>
                            <p className="mt-2 text-3xl font-bold">{formatCurrency(saldoAtual)}</p>
                            <p className="mt-1 text-sm opacity-70">Até {MESES[mesSelecionado - 1]}</p>
                        </div>
                    </div>
                </div>

                {/* Detalhamento por Categoria */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                    {/* Despesas por Categoria */}
                    <div className="rounded-2xl bg-white p-6 shadow-lg">
                        <h3 className="mb-4 text-lg font-semibold text-slate-800">Despesas por Categoria</h3>
                        <div className="space-y-3">
                            {categoriasPagar.length === 0 ? (
                                <p className="text-slate-400 text-center py-4">Nenhuma categoria cadastrada</p>
                            ) : (
                                categoriasPagar.map((cat) => {
                                    const total = contasPagar
                                        .filter(c => c.categoria_id === cat.id)
                                        .reduce((acc, c) => acc + Number(c.valor), 0);
                                    const percentual = totalPagarMes > 0
                                        ? (total / totalPagarMes) * 100
                                        : 0;

                                    return (
                                        <div key={cat.id} className="flex items-center gap-4">
                                            <div className="h-3 w-3 rounded-full" style={{ backgroundColor: cat.cor }} />
                                            <span className="flex-1 text-sm text-slate-600">{cat.nome}</span>
                                            <div className="w-32 rounded-full bg-slate-100">
                                                <div
                                                    className="h-2 rounded-full transition-all"
                                                    style={{ width: `${Math.min(percentual, 100)}%`, backgroundColor: cat.cor }}
                                                />
                                            </div>
                                            <span className="w-24 text-right text-sm font-medium text-slate-700">
                                                {formatCurrency(total)}
                                            </span>
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    </div>

                    {/* Receitas por Categoria */}
                    <div className="rounded-2xl bg-white p-6 shadow-lg">
                        <h3 className="mb-4 text-lg font-semibold text-slate-800">Receitas por Categoria</h3>
                        <div className="space-y-3">
                            {categoriasReceber.length === 0 ? (
                                <p className="text-slate-400 text-center py-4">Nenhuma categoria cadastrada</p>
                            ) : (
                                categoriasReceber.map((cat) => {
                                    const total = contasReceber
                                        .filter(c => c.categoria_id === cat.id)
                                        .reduce((acc, c) => acc + Number(c.valor), 0);
                                    const percentual = totalReceberMes > 0
                                        ? (total / totalReceberMes) * 100
                                        : 0;

                                    return (
                                        <div key={cat.id} className="flex items-center gap-4">
                                            <div className="h-3 w-3 rounded-full" style={{ backgroundColor: cat.cor }} />
                                            <span className="flex-1 text-sm text-slate-600">{cat.nome}</span>
                                            <div className="w-32 rounded-full bg-slate-100">
                                                <div
                                                    className="h-2 rounded-full transition-all"
                                                    style={{ width: `${Math.min(percentual, 100)}%`, backgroundColor: cat.cor }}
                                                />
                                            </div>
                                            <span className="w-24 text-right text-sm font-medium text-slate-700">
                                                {formatCurrency(total)}
                                            </span>
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    </div>
                </div>

                {/* Resumo Anual */}
                <div className="mt-8 rounded-2xl bg-white p-6 shadow-lg">
                    <h3 className="mb-6 text-lg font-semibold text-slate-800">Resumo Anual - {anoSelecionado}</h3>

                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-slate-100">
                                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-slate-500">Mês</th>
                                    <th className="px-4 py-3 text-right text-xs font-semibold uppercase text-slate-500">A Pagar</th>
                                    <th className="px-4 py-3 text-right text-xs font-semibold uppercase text-slate-500">A Receber</th>
                                    <th className="px-4 py-3 text-right text-xs font-semibold uppercase text-slate-500">Saldo</th>
                                    <th className="px-4 py-3 text-right text-xs font-semibold uppercase text-slate-500">Acumulado</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {MESES.map((mes, idx) => {
                                    const mesNum = idx + 1;
                                    const pagar = contasPagar
                                        .filter(c => {
                                            const d = new Date(c.vencimento);
                                            return d.getMonth() + 1 === mesNum && d.getFullYear() === anoSelecionado;
                                        })
                                        .reduce((acc, c) => acc + Number(c.valor), 0);
                                    const receber = contasReceber
                                        .filter(c => {
                                            const d = new Date(c.vencimento);
                                            return d.getMonth() + 1 === mesNum && d.getFullYear() === anoSelecionado;
                                        })
                                        .reduce((acc, c) => acc + Number(c.valor), 0);
                                    const saldo = receber - pagar;

                                    return (
                                        <tr key={mes} className={mesSelecionado === mesNum ? 'bg-emerald-50' : 'hover:bg-slate-50'}>
                                            <td className="px-4 py-3 font-medium text-slate-700">{mes}</td>
                                            <td className="px-4 py-3 text-right text-rose-600">{formatCurrency(pagar)}</td>
                                            <td className="px-4 py-3 text-right text-emerald-600">{formatCurrency(receber)}</td>
                                            <td className={`px-4 py-3 text-right font-medium ${saldo >= 0 ? 'text-blue-600' : 'text-amber-600'}`}>
                                                {formatCurrency(saldo)}
                                            </td>
                                            <td className="px-4 py-3 text-right text-slate-600">
                                                {formatCurrency(saldoAcumulado[idx] || 0)}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                            <tfoot>
                                <tr className="border-t-2 border-slate-200 bg-slate-50">
                                    <td className="px-4 py-3 font-bold text-slate-700">TOTAL</td>
                                    <td className="px-4 py-3 text-right font-bold text-rose-600">
                                        {formatCurrency(contasPagar.reduce((acc, c) => acc + Number(c.valor), 0))}
                                    </td>
                                    <td className="px-4 py-3 text-right font-bold text-emerald-600">
                                        {formatCurrency(contasReceber.reduce((acc, c) => acc + Number(c.valor), 0))}
                                    </td>
                                    <td className={`px-4 py-3 text-right font-bold ${saldoAtual >= 0 ? 'text-blue-600' : 'text-amber-600'}`}>
                                        {formatCurrency(saldoAtual)}
                                    </td>
                                    <td className="px-4 py-3"></td>
                                </tr>
                            </tfoot>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
}
