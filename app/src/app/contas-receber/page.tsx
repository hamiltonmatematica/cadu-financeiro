'use client';

import { useState, useEffect } from 'react';
import Header from '@/components/layout/Header';
import Link from 'next/link';
import { Plus, Search, Check, Trash2, Edit, AlertTriangle, X, Calendar, Loader2, RotateCcw } from 'lucide-react';
import { getContasReceber, getCategorias, marcarComoRecebido, deleteContaReceber, updateContaReceber } from '@/lib/database';
import { formatCurrency, formatDate, isVencida, MESES } from '@/lib/utils';
import { ContaReceber, Categoria } from '@/types';

export default function ContasReceberPage() {
    const [contas, setContas] = useState<ContaReceber[]>([]);
    const [categorias, setCategorias] = useState<Categoria[]>([]);
    const [loading, setLoading] = useState(true);
    const [filtroStatus, setFiltroStatus] = useState<'todos' | 'pendente' | 'recebido' | 'vencido'>('todos');
    const [busca, setBusca] = useState('');
    const [mesSelecionado, setMesSelecionado] = useState<number>(new Date().getMonth() + 1);
    const [anoSelecionado, setAnoSelecionado] = useState<number>(new Date().getFullYear());

    // Modal states
    const [modalExcluir, setModalExcluir] = useState<string | null>(null);
    const [modalEditar, setModalEditar] = useState<ContaReceber | null>(null);
    const [editForm, setEditForm] = useState({
        descricao: '',
        categoria_id: '',
        vencimento: '',
        valor: '',
    });
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            setLoading(true);
            const [contasData, categoriasData] = await Promise.all([
                getContasReceber(),
                getCategorias('receber'),
            ]);
            setContas(contasData);
            setCategorias(categoriasData);
        } catch (error) {
            console.error('Erro ao carregar dados:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (modalEditar) {
            setEditForm({
                descricao: modalEditar.descricao,
                categoria_id: modalEditar.categoria_id || '',
                vencimento: modalEditar.vencimento,
                valor: String(modalEditar.valor),
            });
        }
    }, [modalEditar]);

    const contasFiltradas = contas.filter((conta) => {
        // Filtro de mês/ano
        const dataConta = new Date(conta.vencimento);
        if (dataConta.getMonth() + 1 !== mesSelecionado || dataConta.getFullYear() !== anoSelecionado) {
            return false;
        }

        // Filtro de busca
        if (busca && !conta.descricao.toLowerCase().includes(busca.toLowerCase())) {
            return false;
        }

        // Filtro de status
        if (filtroStatus === 'recebido' && !conta.recebido) return false;
        if (filtroStatus === 'pendente' && conta.recebido) return false;
        if (filtroStatus === 'vencido' && !isVencida(conta.vencimento, conta.recebido)) return false;

        return true;
    });

    const handleMarcarComoRecebido = async (id: string) => {
        try {
            setSaving(true);
            await marcarComoRecebido(id, true);
            setContas(contas.map(c =>
                c.id === id
                    ? { ...c, recebido: true, data_recebimento: new Date().toISOString().split('T')[0] }
                    : c
            ));
        } catch (error) {
            console.error('Erro ao marcar como recebido:', error);
        } finally {
            setSaving(false);
        }
    };

    const handleDesmarcarRecebido = async (id: string) => {
        try {
            setSaving(true);
            await marcarComoRecebido(id, false);
            setContas(contas.map(c =>
                c.id === id
                    ? { ...c, recebido: false, data_recebimento: null }
                    : c
            ));
        } catch (error) {
            console.error('Erro ao desmarcar:', error);
        } finally {
            setSaving(false);
        }
    };

    const confirmarExclusao = async () => {
        if (modalExcluir) {
            try {
                setSaving(true);
                await deleteContaReceber(modalExcluir);
                setContas(contas.filter(c => c.id !== modalExcluir));
                setModalExcluir(null);
            } catch (error) {
                console.error('Erro ao excluir:', error);
            } finally {
                setSaving(false);
            }
        }
    };

    const salvarEdicao = async () => {
        if (modalEditar) {
            try {
                setSaving(true);
                await updateContaReceber(modalEditar.id, {
                    descricao: editForm.descricao,
                    categoria_id: editForm.categoria_id || null,
                    vencimento: editForm.vencimento,
                    valor: Number(editForm.valor),
                });
                setContas(contas.map(c =>
                    c.id === modalEditar.id
                        ? {
                            ...c,
                            descricao: editForm.descricao,
                            categoria_id: editForm.categoria_id || null,
                            vencimento: editForm.vencimento,
                            valor: Number(editForm.valor),
                        }
                        : c
                ));
                setModalEditar(null);
            } catch (error) {
                console.error('Erro ao salvar:', error);
            } finally {
                setSaving(false);
            }
        }
    };

    const getCategoriaNome = (categoriaId: string | null) => {
        if (!categoriaId) return 'Sem categoria';
        return categorias.find(c => c.id === categoriaId)?.nome || 'Outros';
    };

    const getCategoriaCor = (categoriaId: string | null) => {
        if (!categoriaId) return '#888';
        return categorias.find(c => c.id === categoriaId)?.cor || '#888';
    };

    const totalPendente = contasFiltradas.filter(c => !c.recebido).reduce((acc, c) => acc + Number(c.valor), 0);
    const totalRecebido = contasFiltradas.filter(c => c.recebido).reduce((acc, c) => acc + Number(c.valor), 0);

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
                title="Contas a Receber"
                subtitle="Gerencie suas receitas e entradas financeiras"
            />

            <div className="p-8">
                {/* Filtro de Período */}
                <div className="mb-6 flex flex-wrap items-center gap-4 rounded-xl bg-white p-4 shadow-sm">
                    <div className="flex items-center gap-2">
                        <Calendar className="h-5 w-5 text-emerald-600" />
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
                </div>

                {/* Actions Bar */}
                <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                            <input
                                type="text"
                                placeholder="Buscar contas..."
                                value={busca}
                                onChange={(e) => setBusca(e.target.value)}
                                className="w-64 rounded-lg border border-slate-200 bg-white py-2 pl-10 pr-4 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                            />
                        </div>

                        <div className="flex items-center gap-2 rounded-lg bg-white p-1 shadow-sm">
                            {(['todos', 'pendente', 'recebido', 'vencido'] as const).map((status) => (
                                <button
                                    key={status}
                                    onClick={() => setFiltroStatus(status)}
                                    className={`rounded-md px-4 py-2 text-sm font-medium transition-colors ${filtroStatus === status
                                        ? 'bg-emerald-500 text-white'
                                        : 'text-slate-600 hover:bg-slate-100'
                                        }`}
                                >
                                    {status.charAt(0).toUpperCase() + status.slice(1)}
                                </button>
                            ))}
                        </div>
                    </div>

                    <Link
                        href="/contas-receber/nova"
                        className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-green-600 px-5 py-2.5 font-medium text-white shadow-lg shadow-emerald-500/30 transition-all hover:shadow-xl"
                    >
                        <Plus className="h-5 w-5" />
                        Nova Conta
                    </Link>
                </div>

                {/* Summary Cards */}
                <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div className="rounded-xl bg-white p-4 shadow-sm">
                        <p className="text-sm text-slate-500">A Receber</p>
                        <p className="text-2xl font-bold text-amber-600">{formatCurrency(totalPendente)}</p>
                    </div>
                    <div className="rounded-xl bg-white p-4 shadow-sm">
                        <p className="text-sm text-slate-500">Total Recebido</p>
                        <p className="text-2xl font-bold text-emerald-600">{formatCurrency(totalRecebido)}</p>
                    </div>
                    <div className="rounded-xl bg-white p-4 shadow-sm">
                        <p className="text-sm text-slate-500">Quantidade</p>
                        <p className="text-2xl font-bold text-slate-700">{contasFiltradas.length} contas</p>
                    </div>
                </div>

                {/* Table */}
                <div className="overflow-hidden rounded-2xl bg-white shadow-lg">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-slate-100 bg-slate-50">
                                <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">Descrição</th>
                                <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">Categoria</th>
                                <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">Vencimento</th>
                                <th className="px-6 py-4 text-right text-xs font-semibold uppercase tracking-wider text-slate-500">Valor</th>
                                <th className="px-6 py-4 text-center text-xs font-semibold uppercase tracking-wider text-slate-500">Status</th>
                                <th className="px-6 py-4 text-center text-xs font-semibold uppercase tracking-wider text-slate-500">Ações</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {contasFiltradas.map((conta) => {
                                const vencida = isVencida(conta.vencimento, conta.recebido);
                                return (
                                    <tr key={conta.id} className="transition-colors hover:bg-slate-50">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                {vencida && <AlertTriangle className="h-4 w-4 text-amber-500" />}
                                                <span className="font-medium text-slate-700">{conta.descricao}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span
                                                className="inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium"
                                                style={{ backgroundColor: getCategoriaCor(conta.categoria_id) + '20', color: getCategoriaCor(conta.categoria_id) }}
                                            >
                                                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: getCategoriaCor(conta.categoria_id) }} />
                                                {getCategoriaNome(conta.categoria_id)}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-slate-600">
                                            {formatDate(conta.vencimento)}
                                        </td>
                                        <td className="px-6 py-4 text-right font-semibold text-emerald-600">
                                            {formatCurrency(Number(conta.valor))}
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            <span className={`inline-block rounded-full px-3 py-1 text-xs font-medium ${conta.recebido
                                                ? 'bg-emerald-100 text-emerald-700'
                                                : vencida
                                                    ? 'bg-red-100 text-red-700'
                                                    : 'bg-amber-100 text-amber-700'
                                                }`}>
                                                {conta.recebido ? 'Recebido' : vencida ? 'Vencida' : 'Pendente'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center justify-center gap-2">
                                                {!conta.recebido ? (
                                                    <button
                                                        onClick={() => handleMarcarComoRecebido(conta.id)}
                                                        disabled={saving}
                                                        className="rounded-lg bg-emerald-100 p-2 text-emerald-600 transition-colors hover:bg-emerald-200 disabled:opacity-50"
                                                        title="Marcar como recebido"
                                                    >
                                                        <Check className="h-4 w-4" />
                                                    </button>
                                                ) : (
                                                    <button
                                                        onClick={() => handleDesmarcarRecebido(conta.id)}
                                                        disabled={saving}
                                                        className="rounded-lg bg-amber-100 p-2 text-amber-600 transition-colors hover:bg-amber-200 disabled:opacity-50"
                                                        title="Desmarcar recebimento"
                                                    >
                                                        <RotateCcw className="h-4 w-4" />
                                                    </button>
                                                )}
                                                <button
                                                    onClick={() => setModalEditar(conta)}
                                                    className="rounded-lg bg-slate-100 p-2 text-slate-600 transition-colors hover:bg-slate-200"
                                                    title="Editar"
                                                >
                                                    <Edit className="h-4 w-4" />
                                                </button>
                                                <button
                                                    onClick={() => setModalExcluir(conta.id)}
                                                    className="rounded-lg bg-red-100 p-2 text-red-600 transition-colors hover:bg-red-200"
                                                    title="Excluir"
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>

                    {contasFiltradas.length === 0 && (
                        <div className="flex flex-col items-center justify-center py-12">
                            <Calendar className="mb-3 h-12 w-12 text-slate-300" />
                            <p className="text-slate-500">Nenhuma conta encontrada para {MESES[mesSelecionado - 1]}/{anoSelecionado}</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Modal de Exclusão */}
            {modalExcluir && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
                        <div className="mb-4 flex items-center gap-3">
                            <div className="rounded-full bg-red-100 p-3">
                                <Trash2 className="h-6 w-6 text-red-600" />
                            </div>
                            <div>
                                <h3 className="text-lg font-semibold text-slate-800">Excluir Conta</h3>
                                <p className="text-sm text-slate-500">Esta ação não pode ser desfeita</p>
                            </div>
                        </div>
                        <p className="mb-6 text-slate-600">
                            Tem certeza que deseja excluir esta conta? Todos os dados serão perdidos permanentemente.
                        </p>
                        <div className="flex justify-end gap-3">
                            <button
                                onClick={() => setModalExcluir(null)}
                                disabled={saving}
                                className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50"
                            >
                                Cancelar
                            </button>
                            <button
                                onClick={confirmarExclusao}
                                disabled={saving}
                                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-red-700 disabled:opacity-50"
                            >
                                {saving ? 'Excluindo...' : 'Excluir'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal de Edição */}
            {modalEditar && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
                        <div className="mb-6 flex items-center justify-between">
                            <h3 className="text-lg font-semibold text-slate-800">Editar Conta</h3>
                            <button
                                onClick={() => setModalEditar(null)}
                                className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <label className="mb-2 block text-sm font-medium text-slate-700">Descrição</label>
                                <input
                                    type="text"
                                    value={editForm.descricao}
                                    onChange={(e) => setEditForm({ ...editForm, descricao: e.target.value })}
                                    className="w-full rounded-lg border border-slate-200 px-4 py-3 text-slate-700 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-slate-700">Categoria</label>
                                <select
                                    value={editForm.categoria_id}
                                    onChange={(e) => setEditForm({ ...editForm, categoria_id: e.target.value })}
                                    className="w-full rounded-lg border border-slate-200 px-4 py-3 text-slate-700 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                                >
                                    <option value="">Sem categoria</option>
                                    {categorias.map((cat) => (
                                        <option key={cat.id} value={cat.id}>{cat.nome}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="mb-2 block text-sm font-medium text-slate-700">Vencimento</label>
                                    <input
                                        type="date"
                                        value={editForm.vencimento}
                                        onChange={(e) => setEditForm({ ...editForm, vencimento: e.target.value })}
                                        className="w-full rounded-lg border border-slate-200 px-4 py-3 text-slate-700 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                                    />
                                </div>
                                <div>
                                    <label className="mb-2 block text-sm font-medium text-slate-700">Valor (R$)</label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        value={editForm.valor}
                                        onChange={(e) => setEditForm({ ...editForm, valor: e.target.value })}
                                        className="w-full rounded-lg border border-slate-200 px-4 py-3 text-slate-700 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="mt-6 flex justify-end gap-3">
                            <button
                                onClick={() => setModalEditar(null)}
                                disabled={saving}
                                className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50"
                            >
                                Cancelar
                            </button>
                            <button
                                onClick={salvarEdicao}
                                disabled={saving}
                                className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-emerald-700 disabled:opacity-50"
                            >
                                {saving ? 'Salvando...' : 'Salvar Alterações'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
