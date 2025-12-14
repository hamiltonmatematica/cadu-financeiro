import { Categoria, ContaPagar, ContaReceber, DashboardData } from '@/types';

// Categorias padrão baseadas na planilha Excel
export const categoriasPagar: Categoria[] = [
    { id: '1', nome: 'Contas Fixas Mensais', tipo: 'pagar', cor: '#ef4444' },
    { id: '2', nome: 'Contas Variáveis', tipo: 'pagar', cor: '#f97316' },
    { id: '3', nome: 'Fornecedores', tipo: 'pagar', cor: '#eab308' },
    { id: '4', nome: 'Funcionários', tipo: 'pagar', cor: '#84cc16' },
    { id: '5', nome: 'Impostos', tipo: 'pagar', cor: '#06b6d4' },
    { id: '6', nome: 'Outros', tipo: 'pagar', cor: '#8b5cf6' },
];

export const categoriasReceber: Categoria[] = [
    { id: '7', nome: 'Vendas a Vista', tipo: 'receber', cor: '#22c55e' },
    { id: '8', nome: 'Vendas a Prazo', tipo: 'receber', cor: '#14b8a6' },
    { id: '9', nome: 'Mensalidades', tipo: 'receber', cor: '#3b82f6' },
    { id: '10', nome: 'Receita Fixa', tipo: 'receber', cor: '#6366f1' },
    { id: '11', nome: 'Outros', tipo: 'receber', cor: '#a855f7' },
];

export const todasCategorias = [...categoriasPagar, ...categoriasReceber];

// Dados de exemplo para demonstração
export const contasPagarMock: ContaPagar[] = [
    { id: '1', vencimento: '2025-12-10', categoria_id: '1', descricao: 'Aluguel', valor: 1500, pago: true, data_pagamento: '2025-12-10', created_at: '2025-12-01' },
    { id: '2', vencimento: '2025-12-15', categoria_id: '1', descricao: 'Internet', valor: 120, pago: false, created_at: '2025-12-01' },
    { id: '3', vencimento: '2025-12-20', categoria_id: '2', descricao: 'Supermercado', valor: 800, pago: false, created_at: '2025-12-05' },
    { id: '4', vencimento: '2025-12-05', categoria_id: '5', descricao: 'IPTU', valor: 350, pago: false, created_at: '2025-12-01' },
    { id: '5', vencimento: '2025-12-25', categoria_id: '1', descricao: 'Energia', valor: 280, pago: false, created_at: '2025-12-01' },
    { id: '6', vencimento: '2025-11-15', categoria_id: '2', descricao: 'Combustível', valor: 400, pago: true, data_pagamento: '2025-11-15', created_at: '2025-11-01' },
    { id: '7', vencimento: '2025-11-10', categoria_id: '1', descricao: 'Aluguel', valor: 1500, pago: true, data_pagamento: '2025-11-10', created_at: '2025-11-01' },
];

export const contasReceberMock: ContaReceber[] = [
    { id: '1', vencimento: '2025-12-15', categoria_id: '7', descricao: 'Venda produto A', valor: 2500, recebido: true, data_recebimento: '2025-12-15', created_at: '2025-12-01' },
    { id: '2', vencimento: '2025-12-20', categoria_id: '8', descricao: 'Prestação cliente X', valor: 1200, recebido: false, created_at: '2025-12-05' },
    { id: '3', vencimento: '2025-12-10', categoria_id: '10', descricao: 'Salário', valor: 5000, recebido: true, data_recebimento: '2025-12-10', created_at: '2025-12-01' },
    { id: '4', vencimento: '2025-12-25', categoria_id: '9', descricao: 'Mensalidade curso', valor: 300, recebido: false, created_at: '2025-12-01' },
    { id: '5', vencimento: '2025-11-10', categoria_id: '10', descricao: 'Salário', valor: 5000, recebido: true, data_recebimento: '2025-11-10', created_at: '2025-11-01' },
];

// Funções para calcular dados do dashboard
export function calcularDashboard(
    contasPagar: ContaPagar[],
    contasReceber: ContaReceber[]
): DashboardData {
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);

    const totalPagar = contasPagar
        .filter(c => !c.pago)
        .reduce((acc, c) => acc + c.valor, 0);

    const totalReceber = contasReceber
        .filter(c => !c.recebido)
        .reduce((acc, c) => acc + c.valor, 0);

    const contasVencidas = contasPagar.filter(c => {
        if (c.pago) return false;
        const venc = new Date(c.vencimento);
        return venc < hoje;
    }).length;

    const saldoAtual = totalReceber - totalPagar;

    // Gastos por categoria
    const gastosPorCategoriaMap = new Map<string, number>();
    contasPagar.forEach(c => {
        const cat = categoriasPagar.find(cat => cat.id === c.categoria_id);
        if (cat) {
            const atual = gastosPorCategoriaMap.get(cat.nome) || 0;
            gastosPorCategoriaMap.set(cat.nome, atual + c.valor);
        }
    });

    const gastosPorCategoria = Array.from(gastosPorCategoriaMap.entries()).map(([nome, valor]) => {
        const cat = categoriasPagar.find(c => c.nome === nome);
        return { nome, valor, cor: cat?.cor || '#888' };
    });

    // Evolução mensal (últimos 6 meses)
    const meses = ['Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
    const evolucaoMensal = meses.map((mes, idx) => {
        const mesNum = idx + 7; // Julho = 7
        const pagar = contasPagar
            .filter(c => new Date(c.vencimento).getMonth() + 1 === mesNum)
            .reduce((acc, c) => acc + c.valor, 0);
        const receber = contasReceber
            .filter(c => new Date(c.vencimento).getMonth() + 1 === mesNum)
            .reduce((acc, c) => acc + c.valor, 0);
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
        totalReceber,
        saldoAtual,
        contasVencidas,
        gastosPorCategoria,
        evolucaoMensal,
        evolucaoSaldo,
    };
}
