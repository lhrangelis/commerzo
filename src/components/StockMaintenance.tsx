import { useState } from 'react';
import { useStore } from '../contexts/StoreContext';
import { useAuth } from '../contexts/AuthContext';
import { StockMovementType } from '../types';

export function StockMaintenance() {
  const { products, addStockMovement, getStockMovements } = useStore();
  const { user } = useAuth();
  const [showModal, setShowModal] = useState(false);
  const [filterType, setFilterType] = useState('');
  const [filterProduct, setFilterProduct] = useState('');
  const [dateRange, setDateRange] = useState<'7d' | '30d' | 'all'>('30d');

  const [formData, setFormData] = useState({
    productId: '',
    type: 'entrada' as StockMovementType,
    quantity: '',
    reason: ''
  });

  // getStockMovements is used via the function call
  const movements = getStockMovements();

  const filteredMovements = movements.filter(m => {
    const matchesType = !filterType || m.type === filterType;
    const matchesProduct = !filterProduct || m.productId === filterProduct;
    let matchesDate = true;
    if (dateRange === '7d') {
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
      matchesDate = new Date(m.createdAt) >= sevenDaysAgo;
    } else if (dateRange === '30d') {
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      matchesDate = new Date(m.createdAt) >= thirtyDaysAgo;
    }
    return matchesType && matchesProduct && matchesDate;
  });

  const selectedProduct = products.find(p => p.id === formData.productId);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.productId || !formData.quantity || !formData.reason) {
      alert('Preencha todos os campos obrigatórios');
      return;
    }

    const product = products.find(p => p.id === formData.productId);
    if (!product) return;

    const quantity = parseInt(formData.quantity);
    if (quantity <= 0) {
      alert('A quantidade deve ser maior que zero');
      return;
    }

    let newStock = product.stock;
    if (formData.type === 'entrada') {
      newStock = product.stock + quantity;
    } else if (formData.type === 'saida') {
      if (quantity > product.stock) {
        alert('Quantidade insuficiente em estoque');
        return;
      }
      newStock = product.stock - quantity;
    } else if (formData.type === 'ajuste') {
      newStock = quantity;
    } else if (formData.type === 'perda') {
      if (quantity > product.stock) {
        alert('Quantidade de perda maior que o estoque disponível');
        return;
      }
      newStock = product.stock - quantity;
    }

    addStockMovement({
      productId: product.id,
      productName: product.name,
      type: formData.type,
      quantity: formData.type === 'ajuste' ? Math.abs(newStock - product.stock) : quantity,
      previousStock: product.stock,
      newStock,
      reason: formData.reason,
      userId: user?.id || 'unknown',
      userName: user?.name || 'Desconhecido'
    });

    setFormData({ productId: '', type: 'entrada', quantity: '', reason: '' });
    setShowModal(false);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getTypeConfig = (type: StockMovementType) => {
    switch (type) {
      case 'entrada':
        return { label: 'Entrada', color: 'bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300', icon: 'M19 14l-7 7m0 0l-7-7m7 7V3', iconBg: 'bg-green-500' };
      case 'saida':
        return { label: 'Saída', color: 'bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300', icon: 'M5 10l7-7m0 0l7 7m-7-7v18', iconBg: 'bg-blue-500' };
      case 'ajuste':
        return { label: 'Ajuste', color: 'bg-purple-100 text-purple-700 dark:bg-purple-900/50 dark:text-purple-300', icon: 'M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z', iconBg: 'bg-purple-500' };
      case 'transferencia':
        return { label: 'Transferência', color: 'bg-orange-100 text-orange-700 dark:bg-orange-900/50 dark:text-orange-300', icon: 'M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4', iconBg: 'bg-orange-500' };
      case 'perda':
        return { label: 'Perda', color: 'bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300', icon: 'M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z', iconBg: 'bg-red-500' };
      default:
        return { label: type, color: 'bg-gray-100 text-gray-700', icon: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z', iconBg: 'bg-gray-500' };
    }
  };

  // Stats
  const totalMovements = movements.length;
  const totalEntries = movements.filter(m => m.type === 'entrada').reduce((sum, m) => sum + m.quantity, 0);
  const totalExits = movements.filter(m => ['saida', 'perda'].includes(m.type)).reduce((sum, m) => sum + m.quantity, 0);
  const totalAdjustments = movements.filter(m => m.type === 'ajuste').length;

  const lowStockProducts = products.filter(p => p.stock > 0 && p.stock <= 5);
  const outOfStockProducts = products.filter(p => p.stock === 0);

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Manutenção de Estoque</h1>
          <p className="text-gray-500 dark:text-gray-400">Gerencie entradas, saídas e ajustes de estoque</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-lg hover:bg-indigo-700 transition shadow-sm"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Nova Movimentação
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-4 transition-colors">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 bg-indigo-100 dark:bg-indigo-900/30 rounded-lg flex items-center justify-center">
              <svg className="w-5 h-5 text-indigo-600 dark:text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400 uppercase">Movimentações</p>
              <p className="text-xl font-bold text-gray-800 dark:text-white">{totalMovements}</p>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-4 transition-colors">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 bg-green-100 dark:bg-green-900/30 rounded-lg flex items-center justify-center">
              <svg className="w-5 h-5 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
              </svg>
            </div>
            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400 uppercase">Entradas</p>
              <p className="text-xl font-bold text-green-600 dark:text-green-400">{totalEntries} un.</p>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-4 transition-colors">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 bg-red-100 dark:bg-red-900/30 rounded-lg flex items-center justify-center">
              <svg className="w-5 h-5 text-red-600 dark:text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
              </svg>
            </div>
            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400 uppercase">Saídas/Perdas</p>
              <p className="text-xl font-bold text-red-600 dark:text-red-400">{totalExits} un.</p>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-4 transition-colors">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 bg-purple-100 dark:bg-purple-900/30 rounded-lg flex items-center justify-center">
              <svg className="w-5 h-5 text-purple-600 dark:text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            </div>
            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400 uppercase">Ajustes</p>
              <p className="text-xl font-bold text-purple-600 dark:text-purple-400">{totalAdjustments}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Alerts */}
      {(lowStockProducts.length > 0 || outOfStockProducts.length > 0) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          {outOfStockProducts.length > 0 && (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <svg className="w-5 h-5 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <h3 className="font-semibold text-red-700 dark:text-red-400">Produtos Esgotados</h3>
              </div>
              <div className="flex flex-wrap gap-2">
                {outOfStockProducts.map(p => (
                  <span key={p.id} className="text-sm bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-300 px-3 py-1 rounded-full">
                    {p.name}
                  </span>
                ))}
              </div>
            </div>
          )}
          {lowStockProducts.length > 0 && (
            <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <svg className="w-5 h-5 text-yellow-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                <h3 className="font-semibold text-yellow-700 dark:text-yellow-400">Estoque Baixo</h3>
              </div>
              <div className="flex flex-wrap gap-2">
                {lowStockProducts.map(p => (
                  <span key={p.id} className="text-sm bg-yellow-100 dark:bg-yellow-900/40 text-yellow-700 dark:text-yellow-300 px-3 py-1 rounded-full">
                    {p.name} ({p.stock} un.)
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Filters */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-4 mb-6 transition-colors">
        <div className="flex flex-col md:flex-row gap-4">
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
          >
            <option value="">Todos os tipos</option>
            <option value="entrada">Entrada</option>
            <option value="saida">Saída</option>
            <option value="ajuste">Ajuste</option>
            <option value="transferencia">Transferência</option>
            <option value="perda">Perda</option>
          </select>

          <select
            value={filterProduct}
            onChange={(e) => setFilterProduct(e.target.value)}
            className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
          >
            <option value="">Todos os produtos</option>
            {products.map(p => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>

          <div className="flex gap-2">
            {(['7d', '30d', 'all'] as const).map((range) => (
              <button
                key={range}
                onClick={() => setDateRange(range)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                  dateRange === range
                    ? 'bg-indigo-600 text-white'
                    : 'bg-white dark:bg-gray-700 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-600'
                }`}
              >
                {range === '7d' ? '7 Dias' : range === '30d' ? '30 Dias' : 'Todo'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Movements List */}
      {filteredMovements.length === 0 ? (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-12 text-center transition-colors">
          <div className="h-16 w-16 bg-indigo-100 dark:bg-indigo-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-800 dark:text-white mb-1">Nenhuma movimentação encontrada</h3>
          <p className="text-gray-500 dark:text-gray-400">Comece registrando sua primeira movimentação de estoque</p>
        </div>
      ) : (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden transition-colors">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-700/50">
                <tr className="text-left text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  <th className="px-6 py-3 font-medium">Data/Hora</th>
                  <th className="px-6 py-3 font-medium">Tipo</th>
                  <th className="px-6 py-3 font-medium">Produto</th>
                  <th className="px-6 py-3 font-medium text-center">Qtd</th>
                  <th className="px-6 py-3 font-medium text-center">Estoque Anterior</th>
                  <th className="px-6 py-3 font-medium text-center">Estoque Atual</th>
                  <th className="px-6 py-3 font-medium">Motivo</th>
                  <th className="px-6 py-3 font-medium">Usuário</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                {filteredMovements.map((movement) => {
                  const typeConfig = getTypeConfig(movement.type);
                  return (
                    <tr key={movement.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors">
                      <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400 whitespace-nowrap">
                        {formatDate(movement.createdAt)}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full font-medium ${typeConfig.color}`}>
                          <svg className={`w-3.5 h-3.5 ${typeConfig.iconBg} text-white rounded-full p-0.5`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={typeConfig.icon} />
                          </svg>
                          {typeConfig.label}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center flex-shrink-0">
                            <img
                              src={products.find(p => p.id === movement.productId)?.image || 'https://via.placeholder.com/40'}
                              alt={movement.productName}
                              className="h-full w-full object-cover rounded-lg"
                              onError={(e) => {
                                (e.target as HTMLImageElement).src = 'https://via.placeholder.com/40?text=?';
                              }}
                            />
                          </div>
                          <span className="font-medium text-gray-800 dark:text-white">{movement.productName}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className={`font-bold ${
                          movement.type === 'entrada' ? 'text-green-600 dark:text-green-400' :
                          movement.type === 'perda' ? 'text-red-600 dark:text-red-400' :
                          'text-gray-800 dark:text-white'
                        }`}>
                          {movement.type === 'ajuste' ? '→' : movement.type === 'entrada' ? '+' : '-'}{movement.quantity}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center text-sm text-gray-600 dark:text-gray-400">
                        {movement.previousStock} un.
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className={`font-bold ${
                          movement.newStock === 0 ? 'text-red-600 dark:text-red-400' :
                          movement.newStock <= 5 ? 'text-yellow-600 dark:text-yellow-400' :
                          'text-green-600 dark:text-green-400'
                        }`}>
                          {movement.newStock} un.
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400 max-w-xs truncate">
                        {movement.reason}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <div className="h-6 w-6 rounded-full bg-gradient-to-r from-indigo-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold">
                            {movement.userName.charAt(0).toUpperCase()}
                          </div>
                          <span className="text-sm text-gray-600 dark:text-gray-400">{movement.userName}</span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-100 dark:border-gray-700 sticky top-0 bg-white dark:bg-gray-800 z-10">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-gray-800 dark:text-white">Nova Movimentação de Estoque</h2>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">Registre entrada, saída ou ajuste</p>
                </div>
                <button
                  onClick={() => setShowModal(false)}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition"
                >
                  <svg className="w-5 h-5 text-gray-500 dark:text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              {/* Product Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Produto *
                </label>
                <select
                  value={formData.productId}
                  onChange={(e) => setFormData({ ...formData, productId: e.target.value })}
                  className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  required
                >
                  <option value="">Selecione um produto...</option>
                  {products.map(product => (
                    <option key={product.id} value={product.id}>
                      {product.name} - Estoque atual: {product.stock} un.
                    </option>
                  ))}
                </select>
              </div>

              {/* Current Stock Info */}
              {selectedProduct && (
                <div className="bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20 rounded-xl p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Produto selecionado</p>
                      <p className="font-semibold text-gray-800 dark:text-white">{selectedProduct.name}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-gray-600 dark:text-gray-400">Estoque atual</p>
                      <p className={`text-2xl font-bold ${
                        selectedProduct.stock === 0 ? 'text-red-600' :
                        selectedProduct.stock <= 5 ? 'text-yellow-600' :
                        'text-green-600'
                      }`}>
                        {selectedProduct.stock} un.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Movement Type */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Tipo de Movimentação *
                </label>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
                  {(['entrada', 'saida', 'ajuste', 'transferencia', 'perda'] as const).map((type) => {
                    const config = getTypeConfig(type);
                    return (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setFormData({ ...formData, type })}
                        className={`p-3 rounded-xl border-2 transition-all ${
                          formData.type === type
                            ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/30'
                            : 'border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500'
                        }`}
                      >
                        <div className={`h-8 w-8 ${config.iconBg} rounded-lg flex items-center justify-center mx-auto mb-2`}>
                          <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={config.icon} />
                          </svg>
                        </div>
                        <p className={`text-xs font-medium ${
                          formData.type === type
                            ? 'text-indigo-700 dark:text-indigo-300'
                            : 'text-gray-600 dark:text-gray-400'
                        }`}>
                          {config.label}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Quantity */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  {formData.type === 'ajuste' ? 'Novo Estoque *' : 'Quantidade *'}
                </label>
                <input
                  type="number"
                  min="1"
                  value={formData.quantity}
                  onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                  className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  placeholder={formData.type === 'ajuste' ? 'Digite o novo estoque' : 'Digite a quantidade'}
                  required
                />
                {formData.quantity && selectedProduct && formData.type !== 'ajuste' && (
                  <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                    {formData.type === 'entrada' && `Novo estoque: ${selectedProduct.stock + parseInt(formData.quantity)} un.`}
                    {formData.type === 'saida' && `Novo estoque: ${selectedProduct.stock - parseInt(formData.quantity)} un.`}
                    {formData.type === 'perda' && `Novo estoque: ${selectedProduct.stock - parseInt(formData.quantity)} un.`}
                  </p>
                )}
              </div>

              {/* Reason */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Motivo/Observação *
                </label>
                <textarea
                  value={formData.reason}
                  onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                  rows={3}
                  className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  placeholder="Ex: Compra de fornecedor, Venda, Ajuste de inventário, Produto danificado..."
                  required
                />
              </div>

              {/* Buttons */}
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 px-4 py-2.5 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition font-medium"
                >
                  Registrar Movimentação
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
