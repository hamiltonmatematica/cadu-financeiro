'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Header from '@/components/layout/Header';
import { ArrowLeft, Save } from 'lucide-react';
import Link from 'next/link';
import { categoriasPagar } from '@/lib/mockData';

export default function NovaContaPagarPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        descricao: '',
        categoria_id: '',
        vencimento: '',
        valor: '',
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        // Simular salvamento
        await new Promise(resolve => setTimeout(resolve, 500));

        // Redirecionar para lista
        router.push('/contas-pagar');
    };

    return (
        <div className="min-h-screen">
            <Header
                title="Nova Conta a Pagar"
                subtitle="Cadastre uma nova despesa ou compromisso"
            />

            <div className="p-8">
                <Link
                    href="/contas-pagar"
                    className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-800"
                >
                    <ArrowLeft className="h-4 w-4" />
                    Voltar para lista
                </Link>

                <form onSubmit={handleSubmit} className="mx-auto max-w-2xl rounded-2xl bg-white p-8 shadow-lg">
                    <div className="space-y-6">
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
                                placeholder="Ex: Conta de luz, Aluguel..."
                                className="w-full rounded-lg border border-slate-200 px-4 py-3 text-slate-700 outline-none transition-all focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                            />
                        </div>

                        {/* Categoria */}
                        <div>
                            <label htmlFor="categoria" className="mb-2 block text-sm font-medium text-slate-700">
                                Categoria *
                            </label>
                            <select
                                id="categoria"
                                required
                                value={formData.categoria_id}
                                onChange={(e) => setFormData({ ...formData, categoria_id: e.target.value })}
                                className="w-full rounded-lg border border-slate-200 px-4 py-3 text-slate-700 outline-none transition-all focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                            >
                                <option value="">Selecione uma categoria</option>
                                {categoriasPagar.map((cat) => (
                                    <option key={cat.id} value={cat.id}>
                                        {cat.nome}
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
                            href="/contas-pagar"
                            className="rounded-lg border border-slate-200 px-6 py-3 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50"
                        >
                            Cancelar
                        </Link>
                        <button
                            type="submit"
                            disabled={loading}
                            className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-rose-500 to-red-600 px-6 py-3 text-sm font-medium text-white shadow-lg shadow-rose-500/30 transition-all hover:shadow-xl disabled:opacity-50"
                        >
                            <Save className="h-4 w-4" />
                            {loading ? 'Salvando...' : 'Salvar Conta'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
