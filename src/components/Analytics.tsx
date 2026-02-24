import { useState } from 'react';
import { useStore } from '../contexts/StoreContext';
import { useTheme } from '../contexts/ThemeContext';
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  AreaChart, Area
} from 'recharts';

const COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#f43f5e', '#f97316', '#eab308', '#22c55e', '#06b6d4'];

export function Analytics() {
  const { products, sales, platforms } = useStore();
  const { isDark } = useTheme();
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d' | 'all'>('30d');

  const getFilteredSales = () => {
    const now = new Date();
    const startDate = new Date();
    switch (timeRange) {
      case '7d': startDate.setDate(now.getDate() - 7); break;
      case '30d': startDate.setDate(now.getDate() - 30); break;
      case '90d': startDate.setDate(now.getDate() - 90); break;
      case 'all': startDate.setTime(0); break;
    }
    return sales.filter(s => new Date(s.createdAt) >= startDate);
  };

  const filteredSales = getFilteredSales();
  const completedSales = filteredSales.filter(s => s.status === 'completed');

  const revenueEvolutionData = (() => {
    const grouped: Record<string, { date: string; revenue: number; cost: number; profit: number }> = {};
    completedSales.forEach(sale => {
      const date = new Date(sale.createdAt).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });
      if (!grouped[date]) grouped[date] = { date, revenue: 0, cost: 0, profit: 0 };
      const saleCost = sale.products.reduce((sum, sp) => { const p = products.find(pr => pr.id === sp.productId); return sum + (p ? p.cost * sp.quantity : 0); }, 0);
      grouped[date].revenue += sale.total; grouped[date].cost += saleCost; grouped[date].profit += sale.total - saleCost;
    });
    return Object.values(grouped).slice(-14);
  })();

  const monthlyComparisonData = (() => {
    const monthly: Record<string, { month: string; revenue: number; sales: number }> = {};
    completedSales.forEach(sale => {
      const month = new Date(sale.createdAt).toLocaleDateString('pt-BR', { month: 'short', year: 'numeric' });
      if (!monthly[month]) monthly[month] = { month, revenue: 0, sales: 0 };
      monthly[month].revenue += sale.total; monthly[month].sales += 1;
    });
    return Object.values(monthly).slice(-6);
  })();

  const topProductsData = (() => {
    const ps: Record<string, { name: string; quantity: number; revenue: number }> = {};
    completedSales.forEach(sale => { sale.products.forEach(sp => { if (!ps[sp.productId]) ps[sp.productId] = { name: sp.productName, quantity: 0, revenue: 0 }; ps[sp.productId].quantity += sp.quantity; ps[sp.productId].revenue += sp.price * sp.quantity; }); });
    return Object.values(ps).sort((a, b) => b.revenue - a.revenue).slice(0, 5);
  })();

  const salesByChannelData = (() => {
    const cs: Record<string, { name: string; revenue: number; count: number }> = {};
    completedSales.forEach(sale => { const p = platforms.find(pl => pl.id === sale.platform); const n = p ? p.name : 'Desconhecido'; if (!cs[n]) cs[n] = { name: n, revenue: 0, count: 0 }; cs[n].revenue += sale.total; cs[n].count += 1; });
    return Object.values(cs);
  })();

  const recentTransactions = [...filteredSales].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 10);

  const stockMovementData = (() => {
    const sh: Record<string, { date: string; in: number; out: number; stock: number }> = {};
    products.forEach(product => {
      const date = new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });
      if (!sh[date]) sh[date] = { date, in: 0, out: 0, stock: 0 };
      sh[date].stock += product.stock;
    });
    filteredSales.forEach(sale => {
      const date = new Date(sale.createdAt).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });
      if (!sh[date]) sh[date] = { date, in: 0, out: 0, stock: 0 };
      sale.products.forEach(sp => { sh[date].out += sp.quantity; });
    });
    let cs = 0;
    return Object.values(sh).map(item => { cs = item.stock - item.out; return { ...item, stock: cs }; });
  })();

  const formatCurrency = (value: number) => value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const formatDate = (dateString: string) => new Date(dateString).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  const getStatusColor = (status: string) => { switch (status) { case 'completed': return 'bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300'; case 'pending': return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/50 dark:text-yellow-300'; case 'cancelled': return 'bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300'; default: return 'bg-gray-100 text-gray-700'; } };
  const getStatusLabel = (status: string) => { switch (status) { case 'completed': return 'Concluída'; case 'pending': return 'Pendente'; case 'cancelled': return 'Cancelada'; default: return status; } };

  const axisColor = isDark ? '#9ca3af' : '#6b7280';
  const gridColor = isDark ? '#374151' : '#f0f0f0';

  return (
    <div className="p-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Analytics</h1>
          <p className="text-gray-500 dark:text-gray-400">Análise completa do seu negócio</p>
        </div>
        <div className="flex gap-2">
          {(['7d', '30d', '90d', 'all'] as const).map((range) => (
            <button key={range} onClick={() => setTimeRange(range)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                timeRange === range ? 'bg-indigo-600 text-white' : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700'
              }`}>
              {range === '7d' ? '7 Dias' : range === '30d' ? '30 Dias' : range === '90d' ? '90 Dias' : 'Todo'}
            </button>
          ))}
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl p-6 text-white">
          <p className="text-green-100 text-sm">Receita Total</p>
          <p className="text-2xl font-bold">{formatCurrency(completedSales.reduce((s, sale) => s + sale.total, 0))}</p>
        </div>
        <div className="bg-gradient-to-r from-blue-500 to-indigo-600 rounded-xl p-6 text-white">
          <p className="text-blue-100 text-sm">Lucro Bruto</p>
          <p className="text-2xl font-bold">{formatCurrency(completedSales.reduce((s, sale) => { const c = sale.products.reduce((ps, sp) => { const p = products.find(pr => pr.id === sp.productId); return ps + (p ? p.cost * sp.quantity : 0); }, 0); return s + (sale.total - c); }, 0))}</p>
        </div>
        <div className="bg-gradient-to-r from-purple-500 to-pink-600 rounded-xl p-6 text-white">
          <p className="text-purple-100 text-sm">Vendas Concluídas</p>
          <p className="text-2xl font-bold">{completedSales.length}</p>
        </div>
        <div className="bg-gradient-to-r from-orange-500 to-red-600 rounded-xl p-6 text-white">
          <p className="text-orange-100 text-sm">Ticket Médio</p>
          <p className="text-2xl font-bold">{formatCurrency(completedSales.length > 0 ? completedSales.reduce((s, sale) => s + sale.total, 0) / completedSales.length : 0)}</p>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 transition-colors">
          <h2 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">Evolução Financeira</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueEvolutionData}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                <XAxis dataKey="date" tick={{ fill: axisColor }} />
                <YAxis tickFormatter={(v) => formatCurrency(v)} tick={{ fill: axisColor }} />
                <Tooltip formatter={(v) => formatCurrency(v as number)} contentStyle={{ backgroundColor: isDark ? '#1f2937' : '#fff', border: isDark ? '1px solid #374151' : '1px solid #e5e7eb', borderRadius: '8px', color: isDark ? '#fff' : '#000' }} />
                <Legend />
                <Area type="monotone" dataKey="revenue" stroke="#6366f1" fill="#6366f1" fillOpacity={0.2} name="Receita" />
                <Area type="monotone" dataKey="profit" stroke="#22c55e" fill="#22c55e" fillOpacity={0.2} name="Lucro" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 transition-colors">
          <h2 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">Comparativo Mensal</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyComparisonData}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                <XAxis dataKey="month" tick={{ fill: axisColor }} />
                <YAxis tickFormatter={(v) => formatCurrency(v)} tick={{ fill: axisColor }} />
                <Tooltip formatter={(v) => formatCurrency(v as number)} contentStyle={{ backgroundColor: isDark ? '#1f2937' : '#fff', border: isDark ? '1px solid #374151' : '1px solid #e5e7eb', borderRadius: '8px', color: isDark ? '#fff' : '#000' }} />
                <Legend />
                <Bar dataKey="revenue" fill="#8b5cf6" name="Receita" />
                <Bar dataKey="sales" fill="#ec4899" name="Vendas" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 transition-colors">
          <h2 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">Top 5 Produtos</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topProductsData} layout="vertical" margin={{ left: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                <XAxis type="number" tickFormatter={(v) => formatCurrency(v)} tick={{ fill: axisColor }} />
                <YAxis type="category" dataKey="name" width={120} tick={{ fill: axisColor }} />
                <Tooltip formatter={(v) => formatCurrency(v as number)} contentStyle={{ backgroundColor: isDark ? '#1f2937' : '#fff', border: isDark ? '1px solid #374151' : '1px solid #e5e7eb', borderRadius: '8px', color: isDark ? '#fff' : '#000' }} />
                <Bar dataKey="revenue" fill="#f43f5e" name="Receita" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 transition-colors">
          <h2 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">Vendas por Canal</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={salesByChannelData} cx="50%" cy="50%" labelLine={false}
                  label={({ name, percent }) => `${name} ${((percent ?? 0) * 100).toFixed(0)}%`}
                  outerRadius={80} fill="#8884d8" dataKey="revenue">
                  {salesByChannelData.map((_, index) => (<Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />))}
                </Pie>
                <Tooltip formatter={(v) => formatCurrency(v as number)} contentStyle={{ backgroundColor: isDark ? '#1f2937' : '#fff', border: isDark ? '1px solid #374151' : '1px solid #e5e7eb', borderRadius: '8px', color: isDark ? '#fff' : '#000' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 lg:col-span-2 transition-colors">
          <h2 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">Movimentação do Estoque</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={stockMovementData}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                <XAxis dataKey="date" tick={{ fill: axisColor }} />
                <YAxis tick={{ fill: axisColor }} />
                <Tooltip contentStyle={{ backgroundColor: isDark ? '#1f2937' : '#fff', border: isDark ? '1px solid #374151' : '1px solid #e5e7eb', borderRadius: '8px', color: isDark ? '#fff' : '#000' }} />
                <Legend />
                <Line type="monotone" dataKey="stock" stroke="#6366f1" strokeWidth={2} dot={false} name="Estoque Atual" />
                <Line type="monotone" dataKey="out" stroke="#f43f5e" strokeWidth={2} dot={false} name="Saídas" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Transactions */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 mb-8 transition-colors">
        <h2 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">Transações Recentes</h2>
        {recentTransactions.length === 0 ? (
          <p className="text-gray-500 dark:text-gray-400 text-center py-8">Nenhuma transação no período selecionado</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead><tr className="text-left text-sm text-gray-500 dark:text-gray-400 border-b dark:border-gray-700">
                <th className="pb-3 font-medium">Data</th><th className="pb-3 font-medium">Cliente</th><th className="pb-3 font-medium">Plataforma</th><th className="pb-3 font-medium">Pagamento</th><th className="pb-3 font-medium">Total</th><th className="pb-3 font-medium">Status</th>
              </tr></thead>
              <tbody className="text-sm">
                {recentTransactions.map((sale) => (
                  <tr key={sale.id} className="border-b border-gray-50 dark:border-gray-700/50 hover:bg-gray-50 dark:hover:bg-gray-700/30">
                    <td className="py-3 text-gray-600 dark:text-gray-400">{formatDate(sale.createdAt)}</td>
                    <td className="py-3 font-medium text-gray-800 dark:text-white">{sale.customerName}</td>
                    <td className="py-3 text-gray-600 dark:text-gray-400">{platforms.find(p => p.id === sale.platform)?.name || 'N/A'}</td>
                    <td className="py-3 text-gray-600 dark:text-gray-400">{sale.paymentMethod}</td>
                    <td className="py-3 font-semibold text-green-600 dark:text-green-400">{formatCurrency(sale.total)}</td>
                    <td className="py-3"><span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(sale.status)}`}>{getStatusLabel(sale.status)}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 transition-colors">
          <h2 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">Status do Estoque</h2>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-900/20 rounded-lg"><span className="text-gray-700 dark:text-gray-300">Em Estoque</span><span className="font-bold text-green-600 dark:text-green-400">{products.filter(p => p.stock > 5).length}</span></div>
            <div className="flex items-center justify-between p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg"><span className="text-gray-700 dark:text-gray-300">Estoque Baixo</span><span className="font-bold text-yellow-600 dark:text-yellow-400">{products.filter(p => p.stock > 0 && p.stock <= 5).length}</span></div>
            <div className="flex items-center justify-between p-3 bg-red-50 dark:bg-red-900/20 rounded-lg"><span className="text-gray-700 dark:text-gray-300">Esgotado</span><span className="font-bold text-red-600 dark:text-red-400">{products.filter(p => p.stock === 0).length}</span></div>
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 transition-colors">
          <h2 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">Vendas por Status</h2>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-900/20 rounded-lg"><span className="text-gray-700 dark:text-gray-300">Concluídas</span><span className="font-bold text-green-600 dark:text-green-400">{completedSales.length}</span></div>
            <div className="flex items-center justify-between p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg"><span className="text-gray-700 dark:text-gray-300">Pendentes</span><span className="font-bold text-yellow-600 dark:text-yellow-400">{filteredSales.filter(s => s.status === 'pending').length}</span></div>
            <div className="flex items-center justify-between p-3 bg-red-50 dark:bg-red-900/20 rounded-lg"><span className="text-gray-700 dark:text-gray-300">Canceladas</span><span className="font-bold text-red-600 dark:text-red-400">{filteredSales.filter(s => s.status === 'cancelled').length}</span></div>
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 transition-colors">
          <h2 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">Performance por Plataforma</h2>
          <div className="space-y-3">
            {salesByChannelData.length === 0 ? (
              <p className="text-gray-500 dark:text-gray-400 text-center py-4">Nenhum dado disponível</p>
            ) : (
              salesByChannelData.slice(0, 5).map((channel, index) => (
                <div key={channel.name} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                    <span className="text-gray-700 dark:text-gray-300">{channel.name}</span>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-gray-800 dark:text-white">{formatCurrency(channel.revenue)}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{channel.count} vendas</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
