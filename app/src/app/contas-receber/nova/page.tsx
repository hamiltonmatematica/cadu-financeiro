'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Header from '@/components/layout/Header';
import { ArrowLeft, Save, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { getCategorias, getFormasPagamento, createContaReceber } from '@/lib/database';
import { Categoria, FormaPagamento } from '@/types';

export default function NovaContaReceberPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [loadingData, setLoadingData] = useState(true);
    const [categorias, setCategorias] = useState<Categoria[]>([]);
    const [formasPagamento, setFormasPagamento] = useState<FormaPagamento[]>([]);
    const [error, setError] = useState('');

    const [formData, setFormData] = useState({
        descricao: '',
        categoria_id: '',
        forma_pagamento_id: '',
        vencimento: '',
        valor: '',
    });

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const [cats, formas] = await Promise.all([
                getCategorias('receber'),
                getFormasPagamento(),
            ]);
            setCategorias(cats);
            setFormasPagamento(formas);
        } catch (error) {
            console.error('Erro ao carregar dados:', error);
            setError('Erro ao carregar categorias');
        } finally {
            setLoadingData(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            await createContaReceber({
                descricao: formData.descricao,
                valor: parseFloat(formData.valor),
                vencimento: formData.vencimento,
                categoria_id: formData.categoria_id || null,
                forma_pagamento_id: formData.forma_pagamento_id || null,
            });
            router.push('/contas-receber');
        } catch (error) {
            console.error('Erro ao salvar:', error);
            setError('Erro ao salvar conta. Tente novamente.');
            setLoading(false);
        }
    };

    if (loadingData) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
            </div>
        );
    }

    return (
        <div className="min-h-screen">
            <Header
                title="Nova Conta a Receber"
                subtitle="Cadastre uma nova receita ou entrada"
            />

            <div className="p-8">
                <Link
                    href="/contas-receber"
                    className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-800"
                >
                    <ArrowLeft className="h-4 w-4" />
                    Voltar para lista
                </Link>

                <form onSubmit={handleSubmit} className="mx-auto max-w-2xl rounded-2xl bg-white p-8 shadow-lg">
                    <div className="space-y-6">
                        {/* Erro */}
                        {error && (
                            <div className="bg-red-50 text-red-600 text-sm rounded-lg px-4 py-3">
                                {error}
                            </div>
                        )}

                        {/* Descrição */}
                        <div>
                            <label htmlFor="descricao" className="mb-2 block text-sm font-medium text-slate-700">
                                Descrição *
                            </label>
                            <input
                                type="text"
                                id="descricao"
                                required
                                value={formData.descricao}
                                onChange={(e) => setFormData({ ...formData, descricao: e.target.value })}
                                placeholder="Ex: Venda produto, Mensalidade..."
                                className="w-full rounded-lg border border-slate-200 px-4 py-3 text-slate-700 outline-none transition-all focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                            />
                        </div>

                        {/* Categoria */}
                        <div>
                            <label htmlFor="categoria" className="mb-2 block text-sm font-medium text-slate-700">
                                Categoria
                            </label>
                            <select
                                id="categoria"
                                value={formData.categoria_id}
                                onChange={(e) => setFormData({ ...formData, categoria_id: e.target.value })}
                                className="w-full rounded-lg border border-slate-200 px-4 py-3 text-slate-700 outline-none transition-all focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                            >
                                <option value="">Selecione uma categoria</option>
                                {categorias.map((cat) => (
                                    <option key={cat.id} value={cat.id}>
                                        {cat.nome}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Forma de Pagamento */}
                        <div>
                            <label htmlFor="forma_pagamento" className="mb-2 block text-sm font-medium text-slate-700">
                                Forma de Recebimento
                            </label>
                            <select
                                id="forma_pagamento"
                                value={formData.forma_pagamento_id}
                                onChange={(e) => setFormData({ ...formData, forma_pagamento_id: e.target.value })}
                                className="w-full rounded-lg border border-slate-200 px-4 py-3 text-slate-700 outline-none transition-all focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                            >
                                <option value="">Selecione uma forma de recebimento</option>
                                {formasPagamento.map((forma) => (
                                    <option key={forma.id} value={forma.id}>
                                        {forma.nome}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Vencimento e Valor */}
                        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                            <div>
                                <label htmlFor="vencimento" className="mb-2 block text-sm font-medium text-slate-700">
                                    Data de Vencimento *
                                </label>
                                <input
                                    type="date"
                                    id="vencimento"
                                    required
                                    value={formData.vencimento}
                                    onChange={(e) => setFormData({ ...formData, vencimento: e.target.value })}
                                    className="w-full rounded-lg border border-slate-200 px-4 py-3 text-slate-700 outline-none transition-all focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                                />
                            </div>

                            <div>
                                <label htmlFor="valor" className="mb-2 block text-sm font-medium text-slate-700">
                                    Valor (R$) *
                                </label>
                                <input
                                    type="number"
                                    id="valor"
                                    required
                                    min="0"
                                    step="0.01"
                                    value={formData.valor}
                                    onChange={(e) => setFormData({ ...formData, valor: e.target.value })}
                                    placeholder="0,00"
                                    className="w-full rounded-lg border border-slate-200 px-4 py-3 text-slate-700 outline-none transition-all focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="mt-8 flex items-center justify-end gap-4">
                        <Link
                            href="/contas-receber"
                            className="rounded-lg border border-slate-200 px-6 py-3 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50"
                        >
                            Cancelar
                        </Link>
                        <button
                            type="submit"
                            disabled={loading}
                            className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-emerald-500 to-green-600 px-6 py-3 text-sm font-medium text-white shadow-lg shadow-emerald-500/30 transition-all hover:shadow-xl disabled:opacity-50"
                        >
                            {loading ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                                <Save className="h-4 w-4" />
                            )}
                            {loading ? 'Salvando...' : 'Salvar Conta'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
