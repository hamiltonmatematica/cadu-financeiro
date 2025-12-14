// Tipos atualizados para o banco de dados

export interface Categoria {
  id: string;
  user_id: string;
  nome: string;
  tipo: 'pagar' | 'receber';
  cor: string;
  created_at: string;
}

export interface FormaPagamento {
  id: string;
  user_id: string;
  nome: string;
  created_at: string;
}

export interface ContaPagar {
  id: string;
  user_id: string;
  vencimento: string;
  categoria_id: string | null;
  categoria?: Categoria;
  forma_pagamento_id: string | null;
  forma_pagamento?: FormaPagamento;
  descricao: string;
  valor: number;
  pago: boolean;
  data_pagamento?: string | null;
  created_at: string;
}

export interface ContaReceber {
  id: string;
  user_id: string;
  vencimento: string;
  categoria_id: string | null;
  categoria?: Categoria;
  forma_pagamento_id: string | null;
  forma_pagamento?: FormaPagamento;
  descricao: string;
  valor: number;
  recebido: boolean;
  data_recebimento?: string | null;
  created_at: string;
}

export interface Profile {
  id: string;
  email: string;
  nome: string | null;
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
  formaPagamentoId?: string;
  status?: 'todos' | 'pendente' | 'pago' | 'vencido';
}
