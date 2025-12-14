export interface Categoria {
  id: string;
  nome: string;
  tipo: 'pagar' | 'receber';
  cor: string;
}

export interface ContaPagar {
  id: string;
  vencimento: string;
  categoria_id: string;
  categoria?: Categoria;
  descricao: string;
  valor: number;
  pago: boolean;
  data_pagamento?: string;
  created_at: string;
}

export interface ContaReceber {
  id: string;
  vencimento: string;
  categoria_id: string;
  categoria?: Categoria;
  descricao: string;
  valor: number;
  recebido: boolean;
  data_recebimento?: string;
  created_at: string;
}

export interface DashboardData {
  totalPagar: number;
  totalReceber: number;
  saldoAtual: number;
  contasVencidas: number;
  gastosPorCategoria: { nome: string; valor: number; cor: string }[];
  evolucaoMensal: { mes: string; pagar: number; receber: number }[];
  evolucaoSaldo: { mes: string; saldo: number }[];
}

export interface FiltroContas {
  dataInicio?: string;
  dataFim?: string;
  categoriaId?: string;
  status?: 'todos' | 'pendente' | 'pago' | 'vencido';
}
