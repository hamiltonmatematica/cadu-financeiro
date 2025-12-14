'use client';

import Header from '@/components/layout/Header';
import KPICards from '@/components/dashboard/KPICards';
import PieChartCategoria from '@/components/dashboard/PieChartCategoria';
import BarChartMensal from '@/components/dashboard/BarChartMensal';
import LineChartSaldo from '@/components/dashboard/LineChartSaldo';
import { contasPagarMock, contasReceberMock, calcularDashboard } from '@/lib/mockData';
import { ArrowDownCircle, ArrowUpCircle, Calendar } from 'lucide-react';
import Link from 'next/link';

export default function Dashboard() {
  const dashboardData = calcularDashboard(contasPagarMock, contasReceberMock);

  return (
    <div className="min-h-screen">
      <Header
        title="Dashboard"
        subtitle={`Visão geral das suas finanças • ${new Date().toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}`}
      />

      <div className="p-8">
        {/* KPI Cards */}
        <KPICards
          totalPagar={dashboardData.totalPagar}
          totalReceber={dashboardData.totalReceber}
          saldoAtual={dashboardData.saldoAtual}
          contasVencidas={dashboardData.contasVencidas}
        />

        {/* Quick Actions */}
        <div className="mt-8 flex gap-4">
          <Link
            href="/contas-pagar/nova"
            className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-rose-500 to-red-600 px-6 py-3 font-medium text-white shadow-lg shadow-rose-500/30 transition-all hover:shadow-xl hover:shadow-rose-500/40"
          >
            <ArrowDownCircle className="h-5 w-5" />
            Nova Conta a Pagar
          </Link>
          <Link
            href="/contas-receber/nova"
            className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-green-600 px-6 py-3 font-medium text-white shadow-lg shadow-emerald-500/30 transition-all hover:shadow-xl hover:shadow-emerald-500/40"
          >
            <ArrowUpCircle className="h-5 w-5" />
            Nova Conta a Receber
          </Link>
        </div>

        {/* Charts Grid */}
        <div className="mt-8 grid grid-cols-1 gap-6 xl:grid-cols-2">
          {/* Gastos por Categoria */}
          <div className="rounded-2xl bg-white p-6 shadow-lg shadow-slate-200/50">
            <h3 className="mb-4 text-lg font-semibold text-slate-800">Gastos por Categoria</h3>
            <div className="h-72">
              <PieChartCategoria data={dashboardData.gastosPorCategoria} />
            </div>
          </div>

          {/* Comparativo Mensal */}
          <div className="rounded-2xl bg-white p-6 shadow-lg shadow-slate-200/50">
            <h3 className="mb-4 text-lg font-semibold text-slate-800">Comparativo Mensal</h3>
            <div className="h-72">
              <BarChartMensal data={dashboardData.evolucaoMensal} />
            </div>
          </div>
        </div>

        {/* Evolução do Saldo */}
        <div className="mt-6 rounded-2xl bg-white p-6 shadow-lg shadow-slate-200/50">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-slate-800">Evolução do Saldo</h3>
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Calendar className="h-4 w-4" />
              Últimos 6 meses
            </div>
          </div>
          <div className="h-72">
            <LineChartSaldo data={dashboardData.evolucaoSaldo} />
          </div>
        </div>

        {/* Recent Transactions Preview */}
        <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-2">
          {/* Últimas Contas a Pagar */}
          <div className="rounded-2xl bg-white p-6 shadow-lg shadow-slate-200/50">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-slate-800">Últimas Contas a Pagar</h3>
              <Link href="/contas-pagar" className="text-sm font-medium text-emerald-600 hover:text-emerald-700">
                Ver todas →
              </Link>
            </div>
            <div className="space-y-3">
              {contasPagarMock.slice(0, 4).map((conta) => (
                <div key={conta.id} className="flex items-center justify-between rounded-lg bg-slate-50 px-4 py-3">
                  <div>
                    <p className="font-medium text-slate-700">{conta.descricao}</p>
                    <p className="text-sm text-slate-500">
                      Vence: {new Date(conta.vencimento).toLocaleDateString('pt-BR')}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-rose-600">
                      {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(conta.valor)}
                    </p>
                    <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${conta.pago
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-amber-100 text-amber-700'
                      }`}>
                      {conta.pago ? 'Pago' : 'Pendente'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Últimas Contas a Receber */}
          <div className="rounded-2xl bg-white p-6 shadow-lg shadow-slate-200/50">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-slate-800">Últimas Contas a Receber</h3>
              <Link href="/contas-receber" className="text-sm font-medium text-emerald-600 hover:text-emerald-700">
                Ver todas →
              </Link>
            </div>
            <div className="space-y-3">
              {contasReceberMock.slice(0, 4).map((conta) => (
                <div key={conta.id} className="flex items-center justify-between rounded-lg bg-slate-50 px-4 py-3">
                  <div>
                    <p className="font-medium text-slate-700">{conta.descricao}</p>
                    <p className="text-sm text-slate-500">
                      Vence: {new Date(conta.vencimento).toLocaleDateString('pt-BR')}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-emerald-600">
                      {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(conta.valor)}
                    </p>
                    <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${conta.recebido
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-amber-100 text-amber-700'
                      }`}>
                      {conta.recebido ? 'Recebido' : 'Pendente'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
