import { supabase } from './supabase';
import { Categoria, FormaPagamento, ContaPagar, ContaReceber } from '@/types';

// =============================================
// CATEGORIAS
// =============================================

export async function getCategorias(tipo?: 'pagar' | 'receber'): Promise<Categoria[]> {
    let query = supabase
        .from('categorias')
        .select('*')
        .order('nome');

    if (tipo) {
        query = query.eq('tipo', tipo);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data || [];
}

export async function createCategoria(categoria: Omit<Categoria, 'id' | 'user_id' | 'created_at'>): Promise<Categoria> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Usuário não autenticado');

    const { data, error } = await supabase
        .from('categorias')
        .insert({ ...categoria, user_id: user.id })
        .select()
        .single();

    if (error) throw error;
    return data;
}

export async function updateCategoria(id: string, updates: Partial<Categoria>): Promise<Categoria> {
    const { data, error } = await supabase
        .from('categorias')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

    if (error) throw error;
    return data;
}

export async function deleteCategoria(id: string): Promise<void> {
    const { error } = await supabase
        .from('categorias')
        .delete()
        .eq('id', id);

    if (error) throw error;
}

// =============================================
// FORMAS DE PAGAMENTO
// =============================================

export async function getFormasPagamento(): Promise<FormaPagamento[]> {
    const { data, error } = await supabase
        .from('formas_pagamento')
        .select('*')
        .order('nome');

    if (error) throw error;
    return data || [];
}

export async function createFormaPagamento(nome: string): Promise<FormaPagamento> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Usuário não autenticado');

    const { data, error } = await supabase
        .from('formas_pagamento')
        .insert({ nome, user_id: user.id })
        .select()
        .single();

    if (error) throw error;
    return data;
}

export async function deleteFormaPagamento(id: string): Promise<void> {
    const { error } = await supabase
        .from('formas_pagamento')
        .delete()
        .eq('id', id);

    if (error) throw error;
}

// =============================================
// CONTAS A PAGAR
// =============================================

export async function getContasPagar(): Promise<ContaPagar[]> {
    const { data, error } = await supabase
        .from('contas_pagar')
        .select(`
      *,
      categoria:categorias(*),
      forma_pagamento:formas_pagamento(*)
    `)
        .order('vencimento', { ascending: true });

    if (error) throw error;
    return data || [];
}

export async function createContaPagar(conta: {
    descricao: string;
    valor: number;
    vencimento: string;
    categoria_id: string | null;
    forma_pagamento_id: string | null;
}): Promise<ContaPagar> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Usuário não autenticado');

    const { data, error } = await supabase
        .from('contas_pagar')
        .insert({ ...conta, user_id: user.id })
        .select()
        .single();

    if (error) throw error;
    return data;
}

export async function updateContaPagar(id: string, updates: Partial<ContaPagar>): Promise<ContaPagar> {
    const { data, error } = await supabase
        .from('contas_pagar')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

    if (error) throw error;
    return data;
}

export async function deleteContaPagar(id: string): Promise<void> {
    const { error } = await supabase
        .from('contas_pagar')
        .delete()
        .eq('id', id);

    if (error) throw error;
}

export async function marcarComoPago(id: string, pago: boolean): Promise<ContaPagar> {
    const updates: Partial<ContaPagar> = {
        pago,
        data_pagamento: pago ? new Date().toISOString().split('T')[0] : null,
    };

    return updateContaPagar(id, updates);
}

// =============================================
// CONTAS A RECEBER
// =============================================

export async function getContasReceber(): Promise<ContaReceber[]> {
    const { data, error } = await supabase
        .from('contas_receber')
        .select(`
      *,
      categoria:categorias(*),
      forma_pagamento:formas_pagamento(*)
    `)
        .order('vencimento', { ascending: true });

    if (error) throw error;
    return data || [];
}

export async function createContaReceber(conta: {
    descricao: string;
    valor: number;
    vencimento: string;
    categoria_id: string | null;
    forma_pagamento_id: string | null;
}): Promise<ContaReceber> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Usuário não autenticado');

    const { data, error } = await supabase
        .from('contas_receber')
        .insert({ ...conta, user_id: user.id })
        .select()
        .single();

    if (error) throw error;
    return data;
}

export async function updateContaReceber(id: string, updates: Partial<ContaReceber>): Promise<ContaReceber> {
    const { data, error } = await supabase
        .from('contas_receber')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

    if (error) throw error;
    return data;
}

export async function deleteContaReceber(id: string): Promise<void> {
    const { error } = await supabase
        .from('contas_receber')
        .delete()
        .eq('id', id);

    if (error) throw error;
}

export async function marcarComoRecebido(id: string, recebido: boolean): Promise<ContaReceber> {
    const updates: Partial<ContaReceber> = {
        recebido,
        data_recebimento: recebido ? new Date().toISOString().split('T')[0] : null,
    };

    return updateContaReceber(id, updates);
}

// =============================================
// DASHBOARD
// =============================================

export async function getDashboardData() {
    const [contasPagar, contasReceber, categorias] = await Promise.all([
        getContasPagar(),
        getContasReceber(),
        getCategorias('pagar'),
    ]);

    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);

    // Total a Pagar (todas as contas, pagas ou não)
    const totalPagar = contasPagar.reduce((acc, c) => acc + Number(c.valor), 0);

    // Total Pago (apenas contas já pagas)
    const totalPago = contasPagar
        .filter(c => c.pago)
        .reduce((acc, c) => acc + Number(c.valor), 0);

    // Total a Receber (todas as contas, recebidas ou não)
    const totalReceber = contasReceber.reduce((acc, c) => acc + Number(c.valor), 0);

    // Total Recebido (apenas contas já recebidas)
    const totalRecebido = contasReceber
        .filter(c => c.recebido)
        .reduce((acc, c) => acc + Number(c.valor), 0);

    const contasVencidas = contasPagar.filter(c => {
        if (c.pago) return false;
        const venc = new Date(c.vencimento);
        return venc < hoje;
    }).length;

    const saldoAtual = totalRecebido - totalPago;

    // Gastos por categoria
    const gastosPorCategoriaMap = new Map<string, number>();
    contasPagar.forEach(c => {
        const cat = categorias.find(cat => cat.id === c.categoria_id);
        if (cat) {
            const atual = gastosPorCategoriaMap.get(cat.nome) || 0;
            gastosPorCategoriaMap.set(cat.nome, atual + Number(c.valor));
        }
    });

    const gastosPorCategoria = Array.from(gastosPorCategoriaMap.entries()).map(([nome, valor]) => {
        const cat = categorias.find(c => c.nome === nome);
        return { nome, valor, cor: cat?.cor || '#888' };
    });

    // Evolução mensal (últimos 6 meses)
    const meses = ['Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
    const evolucaoMensal = meses.map((mes, idx) => {
        const mesNum = idx + 7; // Julho = 7
        const pagar = contasPagar
            .filter(c => new Date(c.vencimento).getMonth() + 1 === mesNum)
            .reduce((acc, c) => acc + Number(c.valor), 0);
        const receber = contasReceber
            .filter(c => new Date(c.vencimento).getMonth() + 1 === mesNum)
            .reduce((acc, c) => acc + Number(c.valor), 0);
        return { mes, pagar, receber };
    });

    // Evolução saldo
    let saldoAcumulado = 0;
    const evolucaoSaldo = evolucaoMensal.map(({ mes, pagar, receber }) => {
        saldoAcumulado += receber - pagar;
        return { mes, saldo: saldoAcumulado };
    });

    return {
        totalPagar,
        totalPago,
        totalReceber,
        totalRecebido,
        saldoAtual,
        contasVencidas,
        gastosPorCategoria,
        evolucaoMensal,
        evolucaoSaldo,
        contasPagar,
        contasReceber,
    };
}
