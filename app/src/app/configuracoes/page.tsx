'use client';

import { useState, useEffect } from 'react';
import Header from '@/components/layout/Header';
import { useAuth } from '@/contexts/AuthContext';
import {
    getCategorias,
    createCategoria,
    updateCategoria,
    deleteCategoria,
    getFormasPagamento,
    createFormaPagamento,
    deleteFormaPagamento,
} from '@/lib/database';
import { supabase } from '@/lib/supabase';
import { Categoria, FormaPagamento } from '@/types';
import {
    Plus,
    Trash2,
    Tag,
    CreditCard,
    Loader2,
    Save,
    X,
    User,
    Mail,
} from 'lucide-react';

export default function ConfiguracoesPage() {
    const { user } = useAuth();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    // Perfil
    const [nome, setNome] = useState('');
    const [email, setEmail] = useState('');

    // Categorias
    const [categoriasPagar, setCategoriasPagar] = useState<Categoria[]>([]);
    const [categoriasReceber, setCategoriasReceber] = useState<Categoria[]>([]);
    const [novaCategoriaPagar, setNovaCategoriaPagar] = useState({ nome: '', cor: '#ef4444' });
    const [novaCategoriaReceber, setNovaCategoriaReceber] = useState({ nome: '', cor: '#22c55e' });

    // Formas de Pagamento
    const [formasPagamento, setFormasPagamento] = useState<FormaPagamento[]>([]);
    const [novaFormaPagamento, setNovaFormaPagamento] = useState('');

    // Mensagens
    const [successMessage, setSuccessMessage] = useState('');
    const [errorMessage, setErrorMessage] = useState('');

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            setLoading(true);
            const [catPagar, catReceber, formas] = await Promise.all([
                getCategorias('pagar'),
                getCategorias('receber'),
                getFormasPagamento(),
            ]);
            setCategoriasPagar(catPagar);
            setCategoriasReceber(catReceber);
            setFormasPagamento(formas);

            // Carregar perfil
            if (user) {
                setEmail(user.email || '');
                const { data } = await supabase
                    .from('profiles')
                    .select('nome')
                    .eq('id', user.id)
                    .single();
                if (data) {
                    setNome(data.nome || '');
                }
            }
        } catch (error) {
            console.error('Erro ao carregar dados:', error);
            setErrorMessage('Erro ao carregar dados');
        } finally {
            setLoading(false);
        }
    };

    const showSuccess = (message: string) => {
        setSuccessMessage(message);
        setTimeout(() => setSuccessMessage(''), 3000);
    };

    const showError = (message: string) => {
        setErrorMessage(message);
        setTimeout(() => setErrorMessage(''), 3000);
    };

    // Handler para atualizar perfil
    const handleUpdateProfile = async () => {
        if (!user) return;
        try {
            setSaving(true);
            const { error } = await supabase
                .from('profiles')
                .update({ nome: nome.trim() || null })
                .eq('id', user.id);

            if (error) throw error;
            showSuccess('Perfil atualizado com sucesso!');

            // Forçar recarregamento da sidebar
            window.dispatchEvent(new Event('profile-updated'));
        } catch (error) {
            console.error('Erro ao atualizar perfil:', error);
            showError('Erro ao atualizar perfil');
        } finally {
            setSaving(false);
        }
    };

    // Handlers para Categorias
    const handleAddCategoriaPagar = async () => {
        if (!novaCategoriaPagar.nome.trim()) return;
        try {
            setSaving(true);
            const nova = await createCategoria({
                nome: novaCategoriaPagar.nome,
                tipo: 'pagar',
                cor: novaCategoriaPagar.cor,
            });
            setCategoriasPagar([...categoriasPagar, nova]);
            setNovaCategoriaPagar({ nome: '', cor: '#ef4444' });
            showSuccess('Categoria criada com sucesso!');
        } catch (error) {
            showError('Erro ao criar categoria');
        } finally {
            setSaving(false);
        }
    };

    const handleAddCategoriaReceber = async () => {
        if (!novaCategoriaReceber.nome.trim()) return;
        try {
            setSaving(true);
            const nova = await createCategoria({
                nome: novaCategoriaReceber.nome,
                tipo: 'receber',
                cor: novaCategoriaReceber.cor,
            });
            setCategoriasReceber([...categoriasReceber, nova]);
            setNovaCategoriaReceber({ nome: '', cor: '#22c55e' });
            showSuccess('Categoria criada com sucesso!');
        } catch (error) {
            showError('Erro ao criar categoria');
        } finally {
            setSaving(false);
        }
    };

    const handleUpdateCategoriaCor = async (id: string, cor: string, tipo: 'pagar' | 'receber') => {
        try {
            await updateCategoria(id, { cor });
            if (tipo === 'pagar') {
                setCategoriasPagar(categoriasPagar.map(c => c.id === id ? { ...c, cor } : c));
            } else {
                setCategoriasReceber(categoriasReceber.map(c => c.id === id ? { ...c, cor } : c));
            }
        } catch (error) {
            showError('Erro ao atualizar cor');
        }
    };

    const handleDeleteCategoria = async (id: string, tipo: 'pagar' | 'receber') => {
        if (!confirm('Tem certeza que deseja excluir esta categoria?')) return;
        try {
            await deleteCategoria(id);
            if (tipo === 'pagar') {
                setCategoriasPagar(categoriasPagar.filter(c => c.id !== id));
            } else {
                setCategoriasReceber(categoriasReceber.filter(c => c.id !== id));
            }
            showSuccess('Categoria excluída!');
        } catch (error) {
            showError('Erro ao excluir categoria');
        }
    };

    // Handlers para Formas de Pagamento
    const handleAddFormaPagamento = async () => {
        if (!novaFormaPagamento.trim()) return;
        try {
            setSaving(true);
            const nova = await createFormaPagamento(novaFormaPagamento);
            setFormasPagamento([...formasPagamento, nova]);
            setNovaFormaPagamento('');
            showSuccess('Forma de pagamento criada!');
        } catch (error) {
            showError('Erro ao criar forma de pagamento');
        } finally {
            setSaving(false);
        }
    };

    const handleDeleteFormaPagamento = async (id: string) => {
        if (!confirm('Tem certeza que deseja excluir esta forma de pagamento?')) return;
        try {
            await deleteFormaPagamento(id);
            setFormasPagamento(formasPagamento.filter(f => f.id !== id));
            showSuccess('Forma de pagamento excluída!');
        } catch (error) {
            showError('Erro ao excluir forma de pagamento');
        }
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
                title="Configurações"
                subtitle="Personalize seu perfil, categorias e formas de pagamento"
            />

            <div className="p-8 max-w-4xl mx-auto space-y-8">
                {/* Mensagens */}
                {successMessage && (
                    <div className="bg-emerald-50 text-emerald-700 px-4 py-3 rounded-lg flex items-center gap-2">
                        <Save className="h-5 w-5" />
                        {successMessage}
                    </div>
                )}
                {errorMessage && (
                    <div className="bg-red-50 text-red-700 px-4 py-3 rounded-lg flex items-center gap-2">
                        <X className="h-5 w-5" />
                        {errorMessage}
                    </div>
                )}

                {/* Seção de Perfil */}
                <div className="bg-white rounded-2xl shadow-lg p-6">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="p-2 rounded-lg bg-purple-100">
                            <User className="h-5 w-5 text-purple-600" />
                        </div>
                        <h2 className="text-lg font-semibold text-slate-800">Meu Perfil</h2>
                    </div>

                    <div className="space-y-4">
                        {/* Email (readonly) */}
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">
                                Email
                            </label>
                            <div className="flex items-center gap-3 bg-slate-50 rounded-lg px-4 py-3">
                                <Mail className="h-5 w-5 text-slate-400" />
                                <span className="text-slate-600">{email}</span>
                                <span className="ml-auto text-xs text-slate-400">Não editável</span>
                            </div>
                        </div>

                        {/* Nome */}
                        <div>
                            <label htmlFor="nome" className="block text-sm font-medium text-slate-700 mb-2">
                                Nome
                            </label>
                            <div className="flex gap-2">
                                <input
                                    id="nome"
                                    type="text"
                                    placeholder="Digite seu nome..."
                                    value={nome}
                                    onChange={(e) => setNome(e.target.value)}
                                    className="flex-1 rounded-lg border border-slate-200 px-4 py-3 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                                />
                                <button
                                    onClick={handleUpdateProfile}
                                    disabled={saving}
                                    className="flex items-center gap-2 rounded-lg bg-emerald-500 px-6 py-3 text-white font-medium hover:bg-emerald-600 disabled:opacity-50 transition-colors"
                                >
                                    {saving ? (
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                    ) : (
                                        <Save className="h-4 w-4" />
                                    )}
                                    Salvar
                                </button>
                            </div>
                            <p className="mt-2 text-xs text-slate-500">
                                Este nome será exibido na sidebar e em outras partes do sistema
                            </p>
                        </div>
                    </div>
                </div>

                {/* Categorias a Pagar */}
                <div className="bg-white rounded-2xl shadow-lg p-6">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="p-2 rounded-lg bg-rose-100">
                            <Tag className="h-5 w-5 text-rose-600" />
                        </div>
                        <h2 className="text-lg font-semibold text-slate-800">Categorias - Contas a Pagar</h2>
                    </div>

                    {/* Lista de categorias */}
                    <div className="space-y-2 mb-4">
                        {categoriasPagar.map((cat) => (
                            <div
                                key={cat.id}
                                className="flex items-center justify-between bg-slate-50 rounded-lg px-4 py-3"
                            >
                                <div className="flex items-center gap-3">
                                    <input
                                        type="color"
                                        value={cat.cor}
                                        onChange={(e) => handleUpdateCategoriaCor(cat.id, e.target.value, 'pagar')}
                                        className="w-8 h-8 rounded cursor-pointer border-0"
                                    />
                                    <span className="font-medium text-slate-700">{cat.nome}</span>
                                </div>
                                <button
                                    onClick={() => handleDeleteCategoria(cat.id, 'pagar')}
                                    className="text-slate-400 hover:text-red-500 transition-colors"
                                >
                                    <Trash2 className="h-4 w-4" />
                                </button>
                            </div>
                        ))}
                    </div>

                    {/* Adicionar nova */}
                    <div className="flex gap-2">
                        <input
                            type="color"
                            value={novaCategoriaPagar.cor}
                            onChange={(e) => setNovaCategoriaPagar({ ...novaCategoriaPagar, cor: e.target.value })}
                            className="w-10 h-10 rounded cursor-pointer border-0"
                        />
                        <input
                            type="text"
                            placeholder="Nome da nova categoria..."
                            value={novaCategoriaPagar.nome}
                            onChange={(e) => setNovaCategoriaPagar({ ...novaCategoriaPagar, nome: e.target.value })}
                            onKeyDown={(e) => e.key === 'Enter' && handleAddCategoriaPagar()}
                            className="flex-1 rounded-lg border border-slate-200 px-4 py-2 outline-none focus:border-emerald-500"
                        />
                        <button
                            onClick={handleAddCategoriaPagar}
                            disabled={saving || !novaCategoriaPagar.nome.trim()}
                            className="flex items-center gap-2 rounded-lg bg-rose-500 px-4 py-2 text-white font-medium hover:bg-rose-600 disabled:opacity-50 transition-colors"
                        >
                            <Plus className="h-4 w-4" />
                            Adicionar
                        </button>
                    </div>
                </div>

                {/* Categorias a Receber */}
                <div className="bg-white rounded-2xl shadow-lg p-6">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="p-2 rounded-lg bg-emerald-100">
                            <Tag className="h-5 w-5 text-emerald-600" />
                        </div>
                        <h2 className="text-lg font-semibold text-slate-800">Categorias - Contas a Receber</h2>
                    </div>

                    {/* Lista de categorias */}
                    <div className="space-y-2 mb-4">
                        {categoriasReceber.map((cat) => (
                            <div
                                key={cat.id}
                                className="flex items-center justify-between bg-slate-50 rounded-lg px-4 py-3"
                            >
                                <div className="flex items-center gap-3">
                                    <input
                                        type="color"
                                        value={cat.cor}
                                        onChange={(e) => handleUpdateCategoriaCor(cat.id, e.target.value, 'receber')}
                                        className="w-8 h-8 rounded cursor-pointer border-0"
                                    />
                                    <span className="font-medium text-slate-700">{cat.nome}</span>
                                </div>
                                <button
                                    onClick={() => handleDeleteCategoria(cat.id, 'receber')}
                                    className="text-slate-400 hover:text-red-500 transition-colors"
                                >
                                    <Trash2 className="h-4 w-4" />
                                </button>
                            </div>
                        ))}
                    </div>

                    {/* Adicionar nova */}
                    <div className="flex gap-2">
                        <input
                            type="color"
                            value={novaCategoriaReceber.cor}
                            onChange={(e) => setNovaCategoriaReceber({ ...novaCategoriaReceber, cor: e.target.value })}
                            className="w-10 h-10 rounded cursor-pointer border-0"
                        />
                        <input
                            type="text"
                            placeholder="Nome da nova categoria..."
                            value={novaCategoriaReceber.nome}
                            onChange={(e) => setNovaCategoriaReceber({ ...novaCategoriaReceber, nome: e.target.value })}
                            onKeyDown={(e) => e.key === 'Enter' && handleAddCategoriaReceber()}
                            className="flex-1 rounded-lg border border-slate-200 px-4 py-2 outline-none focus:border-emerald-500"
                        />
                        <button
                            onClick={handleAddCategoriaReceber}
                            disabled={saving || !novaCategoriaReceber.nome.trim()}
                            className="flex items-center gap-2 rounded-lg bg-emerald-500 px-4 py-2 text-white font-medium hover:bg-emerald-600 disabled:opacity-50 transition-colors"
                        >
                            <Plus className="h-4 w-4" />
                            Adicionar
                        </button>
                    </div>
                </div>

                {/* Formas de Pagamento */}
                <div className="bg-white rounded-2xl shadow-lg p-6">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="p-2 rounded-lg bg-blue-100">
                            <CreditCard className="h-5 w-5 text-blue-600" />
                        </div>
                        <h2 className="text-lg font-semibold text-slate-800">Formas de Pagamento</h2>
                    </div>

                    {/* Lista de formas */}
                    <div className="space-y-2 mb-4">
                        {formasPagamento.map((forma) => (
                            <div
                                key={forma.id}
                                className="flex items-center justify-between bg-slate-50 rounded-lg px-4 py-3"
                            >
                                <span className="font-medium text-slate-700">{forma.nome}</span>
                                <button
                                    onClick={() => handleDeleteFormaPagamento(forma.id)}
                                    className="text-slate-400 hover:text-red-500 transition-colors"
                                >
                                    <Trash2 className="h-4 w-4" />
                                </button>
                            </div>
                        ))}
                    </div>

                    {/* Adicionar nova */}
                    <div className="flex gap-2">
                        <input
                            type="text"
                            placeholder="Nome da nova forma de pagamento..."
                            value={novaFormaPagamento}
                            onChange={(e) => setNovaFormaPagamento(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleAddFormaPagamento()}
                            className="flex-1 rounded-lg border border-slate-200 px-4 py-2 outline-none focus:border-emerald-500"
                        />
                        <button
                            onClick={handleAddFormaPagamento}
                            disabled={saving || !novaFormaPagamento.trim()}
                            className="flex items-center gap-2 rounded-lg bg-blue-500 px-4 py-2 text-white font-medium hover:bg-blue-600 disabled:opacity-50 transition-colors"
                        >
                            <Plus className="h-4 w-4" />
                            Adicionar
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
