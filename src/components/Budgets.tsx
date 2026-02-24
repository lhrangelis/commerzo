import { useState } from 'react';
import { useStore } from '../contexts/StoreContext';
import { Budget, BudgetItem } from '../types';

export function Budgets() {
  const {
    products,
    budgets,
    paymentMethods,
    platforms,
    addBudget,
    updateBudgetStatus,
    deleteBudget,
    convertBudgetToSale
  } = useStore();

  const [showModal, setShowModal] = useState(false);
  const [showConvertModal, setShowConvertModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedBudget, setSelectedBudget] = useState<Budget | null>(null);
  const [filterStatus, setFilterStatus] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  const [convertData, setConvertData] = useState({
    paymentMethod: '',
    platform: ''
  });

  const [formData, setFormData] = useState({
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    items: [] as BudgetItem[],
    discount: 0,
    notes: '',
    validDays: 30,
    status: 'draft' as Budget['status']
  });

  const [selectedProductId, setSelectedProductId] = useState('');
  const [itemQuantity, setItemQuantity] = useState(1);
  const [itemDiscount, setItemDiscount] = useState(0);

  const filteredBudgets = budgets.filter(b => {
    const matchesSearch =
      b.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.number.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = !filterStatus || b.status === filterStatus;
    return matchesSearch && matchesStatus;
  }).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const handleAddItem = () => {
    const product = products.find(p => p.id === selectedProductId);
    if (!product || itemQuantity <= 0) return;

    const existingIndex = formData.items.findIndex(i => i.productId === selectedProductId);
    if (existingIndex >= 0) {
      const updated = [...formData.items];
      updated[existingIndex].quantity += itemQuantity;
      setFormData({ ...formData, items: updated });
    } else {
      setFormData({
        ...formData,
        items: [
          ...formData.items,
          {
            productId: product.id,
            productName: product.name,
            quantity: itemQuantity,
            unitPrice: product.price,
            discount: itemDiscount
          }
        ]
      });
    }
    setSelectedProductId('');
    setItemQuantity(1);
    setItemDiscount(0);
  };

  const handleRemoveItem = (productId: string) => {
    setFormData({
      ...formData,
      items: formData.items.filter(i => i.productId !== productId)
    });
  };

  const handleUpdateItemPrice = (productId: string, price: number) => {
    setFormData({
      ...formData,
      items: formData.items.map(i =>
        i.productId === productId ? { ...i, unitPrice: price } : i
      )
    });
  };

  const handleUpdateItemDiscount = (productId: string, discount: number) => {
    setFormData({
      ...formData,
      items: formData.items.map(i =>
        i.productId === productId ? { ...i, discount } : i
      )
    });
  };

  const calculateSubtotal = () => {
    return formData.items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
  };

  const calculateItemsDiscount = () => {
    return formData.items.reduce(
      (sum, i) => sum + (i.unitPrice * i.quantity * i.discount) / 100,
      0
    );
  };

  const calculateTotal = () => {
    const subtotal = calculateSubtotal();
    const itemsDisc = calculateItemsDiscount();
    const globalDisc = (subtotal - itemsDisc) * (formData.discount / 100);
    return subtotal - itemsDisc - globalDisc;
  };

  const resetForm = () => {
    setFormData({
      customerName: '',
      customerEmail: '',
      customerPhone: '',
      items: [],
      discount: 0,
      notes: '',
      validDays: 30,
      status: 'draft'
    });
    setSelectedProductId('');
    setItemQuantity(1);
    setItemDiscount(0);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.items.length === 0) {
      alert('Adicione pelo menos um item ao orçamento.');
      return;
    }

    const validUntil = new Date();
    validUntil.setDate(validUntil.getDate() + formData.validDays);

    addBudget({
      customerName: formData.customerName,
      customerEmail: formData.customerEmail,
      customerPhone: formData.customerPhone,
      items: formData.items,
      subtotal: calculateSubtotal(),
      discount: calculateItemsDiscount() + (calculateSubtotal() - calculateItemsDiscount()) * (formData.discount / 100),
      total: calculateTotal(),
      notes: formData.notes,
      validUntil: validUntil.toISOString(),
      status: formData.status
    });

    resetForm();
    setShowModal(false);
  };

  const handleConvert = () => {
    if (!selectedBudget || !convertData.paymentMethod || !convertData.platform) return;
    convertBudgetToSale(selectedBudget.id, convertData.paymentMethod, convertData.platform);
    setShowConvertModal(false);
    setSelectedBudget(null);
    setConvertData({ paymentMethod: '', platform: '' });
  };

  const openConvertModal = (budget: Budget) => {
    setSelectedBudget(budget);
    setConvertData({ paymentMethod: '', platform: '' });
    setShowConvertModal(true);
  };

  const openDetailModal = (budget: Budget) => {
    setSelectedBudget(budget);
    setShowDetailModal(true);
  };

  const formatCurrency = (value: number) => {
    return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  const getStatusConfig = (status: string) => {
    switch (status) {
      case 'draft':
        return { label: 'Rascunho', color: 'bg-gray-100 text-gray-700', dot: 'bg-gray-400' };
      case 'sent':
        return { label: 'Enviado', color: 'bg-blue-100 text-blue-700', dot: 'bg-blue-400' };
      case 'approved':
        return { label: 'Aprovado', color: 'bg-green-100 text-green-700', dot: 'bg-green-400' };
      case 'rejected':
        return { label: 'Rejeitado', color: 'bg-red-100 text-red-700', dot: 'bg-red-400' };
      case 'expired':
        return { label: 'Expirado', color: 'bg-orange-100 text-orange-700', dot: 'bg-orange-400' };
      case 'converted':
        return { label: 'Convertido', color: 'bg-purple-100 text-purple-700', dot: 'bg-purple-400' };
      default:
        return { label: status, color: 'bg-gray-100 text-gray-700', dot: 'bg-gray-400' };
    }
  };

  const isExpired = (budget: Budget) => {
    return new Date(budget.validUntil) < new Date() && budget.status !== 'converted' && budget.status !== 'rejected';
  };

  // Stats
  const totalBudgets = budgets.length;
  const draftCount = budgets.filter(b => b.status === 'draft').length;
  const sentCount = budgets.filter(b => b.status === 'sent').length;
  const approvedCount = budgets.filter(b => b.status === 'approved').length;
  const convertedCount = budgets.filter(b => b.status === 'converted').length;
  const totalValue = budgets.filter(b => b.status !== 'rejected' && b.status !== 'expired').reduce((s, b) => s + b.total, 0);
  const conversionRate = totalBudgets > 0 ? ((convertedCount / totalBudgets) * 100).toFixed(1) : '0';

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Orçamentos</h1>
          <p className="text-gray-500 dark:text-gray-400">Crie e gerencie orçamentos para seus clientes</p>
        </div>
        <button
          onClick={() => { resetForm(); setShowModal(true); }}
          className="flex items-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-lg hover:bg-indigo-700 transition shadow-sm"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Novo Orçamento
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-4 transition-colors">
          <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider">Total</p>
          <p className="text-2xl font-bold text-gray-800 dark:text-white mt-1">{totalBudgets}</p>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-4 transition-colors">
          <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider">Rascunhos</p>
          <p className="text-2xl font-bold text-gray-600 dark:text-gray-300 mt-1">{draftCount}</p>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-4 transition-colors">
          <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider">Enviados</p>
          <p className="text-2xl font-bold text-blue-600 dark:text-blue-400 mt-1">{sentCount}</p>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-4 transition-colors">
          <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider">Aprovados</p>
          <p className="text-2xl font-bold text-green-600 dark:text-green-400 mt-1">{approvedCount}</p>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-4 transition-colors">
          <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider">Valor Total</p>
          <p className="text-lg font-bold text-emerald-600 dark:text-emerald-400 mt-1">{formatCurrency(totalValue)}</p>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-4 transition-colors">
          <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider">Conversão</p>
          <p className="text-2xl font-bold text-purple-600 dark:text-purple-400 mt-1">{conversionRate}%</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-4 mb-6 transition-colors">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <svg className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
                          <input
              type="text"
              placeholder="Buscar por cliente ou número..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400"
            />
          </div>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          >
            <option value="">Todos os status</option>
            <option value="draft">Rascunho</option>
            <option value="sent">Enviado</option>
            <option value="approved">Aprovado</option>
            <option value="rejected">Rejeitado</option>
            <option value="expired">Expirado</option>
            <option value="converted">Convertido</option>
          </select>
        </div>
      </div>

      {/* Budgets List */}
      {filteredBudgets.length === 0 ? (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-12 text-center transition-colors">
          <div className="h-16 w-16 bg-indigo-100 dark:bg-indigo-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-800 dark:text-white mb-1">Nenhum orçamento encontrado</h3>
          <p className="text-gray-500 dark:text-gray-400">Comece criando seu primeiro orçamento</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredBudgets.map((budget) => {
            const statusConfig = getStatusConfig(isExpired(budget) ? 'expired' : budget.status);
            return (
              <div key={budget.id} className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden hover:shadow-md transition-all">
                <div className="p-6">
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    {/* Left Info */}
                    <div className="flex items-start gap-4">
                      <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                        {budget.customerName.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div className="flex items-center gap-3 mb-1">
                          <h3 className="font-semibold text-gray-800">{budget.customerName}</h3>
                          <span className={`inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full font-medium ${statusConfig.color}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${statusConfig.dot}`} />
                            {statusConfig.label}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-gray-500">
                          <span className="font-mono text-indigo-600 font-medium">{budget.number}</span>
                          {budget.customerEmail && (
                            <span className="flex items-center gap-1">
                              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                              </svg>
                              {budget.customerEmail}
                            </span>
                          )}
                          {budget.customerPhone && (
                            <span className="flex items-center gap-1">
                              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                              </svg>
                              {budget.customerPhone}
                            </span>
                          )}
                        </div>
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-400 mt-1">
                          <span>Criado: {formatDate(budget.createdAt)}</span>
                          <span>Válido até: {formatDate(budget.validUntil)}</span>
                          <span>{budget.items.length} {budget.items.length === 1 ? 'item' : 'itens'}</span>
                        </div>
                      </div>
                    </div>

                    {/* Right - Value & Actions */}
                    <div className="flex flex-col items-end gap-3">
                      <div className="text-right">
                        {budget.discount > 0 && (
                          <p className="text-xs text-gray-400 line-through">{formatCurrency(budget.subtotal)}</p>
                        )}
                        <p className="text-2xl font-bold text-green-600">{formatCurrency(budget.total)}</p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <button
                          onClick={() => openDetailModal(budget)}
                          className="flex items-center gap-1 px-3 py-1.5 bg-gray-50 text-gray-600 rounded-lg hover:bg-gray-100 transition text-sm"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                          </svg>
                          Ver
                        </button>

                        {budget.status === 'draft' && (
                          <button
                            onClick={() => updateBudgetStatus(budget.id, 'sent')}
                            className="flex items-center gap-1 px-3 py-1.5 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition text-sm"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                            </svg>
                            Enviar
                          </button>
                        )}

                        {(budget.status === 'sent' || budget.status === 'draft') && (
                          <button
                            onClick={() => updateBudgetStatus(budget.id, 'approved')}
                            className="flex items-center gap-1 px-3 py-1.5 bg-green-50 text-green-600 rounded-lg hover:bg-green-100 transition text-sm"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                            Aprovar
                          </button>
                        )}

                        {(budget.status === 'approved') && (
                          <button
                            onClick={() => openConvertModal(budget)}
                            className="flex items-center gap-1 px-3 py-1.5 bg-purple-50 text-purple-600 rounded-lg hover:bg-purple-100 transition text-sm font-medium"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                            </svg>
                            Converter em Venda
                          </button>
                        )}

                        {budget.status !== 'converted' && budget.status !== 'rejected' && (
                          <button
                            onClick={() => updateBudgetStatus(budget.id, 'rejected')}
                            className="flex items-center gap-1 px-3 py-1.5 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition text-sm"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                            Rejeitar
                          </button>
                        )}

                        <button
                          onClick={() => { if (confirm('Deseja excluir este orçamento?')) deleteBudget(budget.id); }}
                          className="flex items-center gap-1 px-3 py-1.5 text-red-400 hover:bg-red-50 rounded-lg transition text-sm"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create Budget Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-100 sticky top-0 bg-white z-10">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-gray-800">Novo Orçamento</h2>
                  <p className="text-sm text-gray-500 mt-0.5">Preencha os dados do orçamento</p>
                </div>
                <button onClick={() => setShowModal(false)} className="p-2 hover:bg-gray-100 rounded-lg transition">
                  <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              {/* Client Info */}
              <div>
                <h3 className="text-sm font-semibold text-gray-800 mb-3 flex items-center gap-2">
                  <svg className="w-4 h-4 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                  Dados do Cliente
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Nome *</label>
                    <input
                      type="text"
                      value={formData.customerName}
                      onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      placeholder="Nome do cliente"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                    <input
                      type="email"
                      value={formData.customerEmail}
                      onChange={(e) => setFormData({ ...formData, customerEmail: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      placeholder="email@exemplo.com"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Telefone</label>
                    <input
                      type="text"
                      value={formData.customerPhone}
                      onChange={(e) => setFormData({ ...formData, customerPhone: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      placeholder="(00) 00000-0000"
                    />
                  </div>
                </div>
              </div>

              {/* Items */}
              <div>
                <h3 className="text-sm font-semibold text-gray-800 mb-3 flex items-center gap-2">
                  <svg className="w-4 h-4 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                  </svg>
                  Itens do Orçamento
                </h3>
                <div className="flex flex-col sm:flex-row gap-2 mb-4">
                  <select
                    value={selectedProductId}
                    onChange={(e) => setSelectedProductId(e.target.value)}
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  >
                    <option value="">Selecione um produto...</option>
                    {products.map(product => (
                      <option key={product.id} value={product.id}>
                        {product.name} - {formatCurrency(product.price)} (Est: {product.stock})
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    min="1"
                    value={itemQuantity}
                    onChange={(e) => setItemQuantity(parseInt(e.target.value) || 1)}
                    className="w-20 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    placeholder="Qtd"
                  />
                  <input
                    type="number"
                    min="0"
                    max="100"
                    step="0.5"
                    value={itemDiscount}
                    onChange={(e) => setItemDiscount(parseFloat(e.target.value) || 0)}
                    className="w-24 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    placeholder="Desc %"
                  />
                  <button
                    type="button"
                    onClick={handleAddItem}
                    className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition whitespace-nowrap"
                  >
                    Adicionar
                  </button>
                </div>

                {formData.items.length > 0 && (
                  <div className="border border-gray-200 rounded-xl overflow-hidden">
                    <table className="w-full">
                      <thead className="bg-gray-50 text-xs text-gray-500 uppercase">
                        <tr>
                          <th className="px-4 py-2.5 text-left">Produto</th>
                          <th className="px-4 py-2.5 text-center">Qtd</th>
                          <th className="px-4 py-2.5 text-right">Preço Unit.</th>
                          <th className="px-4 py-2.5 text-center">Desc %</th>
                          <th className="px-4 py-2.5 text-right">Total</th>
                          <th className="px-4 py-2.5 text-center w-10"></th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100 text-sm">
                        {formData.items.map((item) => {
                          const lineTotal = item.unitPrice * item.quantity * (1 - item.discount / 100);
                          return (
                            <tr key={item.productId} className="hover:bg-gray-50">
                              <td className="px-4 py-3 font-medium text-gray-800">{item.productName}</td>
                              <td className="px-4 py-3 text-center text-gray-600">{item.quantity}</td>
                              <td className="px-4 py-3 text-right">
                                <input
                                  type="number"
                                  step="0.01"
                                  value={item.unitPrice}
                                  onChange={(e) => handleUpdateItemPrice(item.productId, parseFloat(e.target.value) || 0)}
                                  className="w-24 px-2 py-1 border border-gray-200 rounded text-right text-sm focus:ring-1 focus:ring-indigo-500"
                                />
                              </td>
                              <td className="px-4 py-3 text-center">
                                <input
                                  type="number"
                                  min="0"
                                  max="100"
                                  step="0.5"
                                  value={item.discount}
                                  onChange={(e) => handleUpdateItemDiscount(item.productId, parseFloat(e.target.value) || 0)}
                                  className="w-16 px-2 py-1 border border-gray-200 rounded text-center text-sm focus:ring-1 focus:ring-indigo-500"
                                />
                              </td>
                              <td className="px-4 py-3 text-right font-semibold text-green-600">{formatCurrency(lineTotal)}</td>
                              <td className="px-4 py-3 text-center">
                                <button
                                  type="button"
                                  onClick={() => handleRemoveItem(item.productId)}
                                  className="p-1 text-red-400 hover:text-red-600 hover:bg-red-50 rounded transition"
                                >
                                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                  </svg>
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Settings & Totals */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Desconto Global (%)</label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      step="0.5"
                      value={formData.discount}
                      onChange={(e) => setFormData({ ...formData, discount: parseFloat(e.target.value) || 0 })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Validade (dias)</label>
                    <input
                      type="number"
                      min="1"
                      value={formData.validDays}
                      onChange={(e) => setFormData({ ...formData, validDays: parseInt(e.target.value) || 30 })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Status Inicial</label>
                    <select
                      value={formData.status}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value as Budget['status'] })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    >
                      <option value="draft">Rascunho</option>
                      <option value="sent">Enviado</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Observações</label>
                    <textarea
                      value={formData.notes}
                      onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                      rows={3}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      placeholder="Condições, observações..."
                    />
                  </div>
                </div>

                {/* Total Summary */}
                <div className="bg-gray-50 rounded-xl p-5 space-y-3 self-start">
                  <h4 className="font-semibold text-gray-800">Resumo do Orçamento</h4>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-500">Subtotal</span>
                    <span className="text-gray-800 font-medium">{formatCurrency(calculateSubtotal())}</span>
                  </div>
                  {calculateItemsDiscount() > 0 && (
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-500">Desconto dos Itens</span>
                      <span className="text-red-500 font-medium">-{formatCurrency(calculateItemsDiscount())}</span>
                    </div>
                  )}
                  {formData.discount > 0 && (
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-500">Desconto Global ({formData.discount}%)</span>
                      <span className="text-red-500 font-medium">
                        -{formatCurrency((calculateSubtotal() - calculateItemsDiscount()) * (formData.discount / 100))}
                      </span>
                    </div>
                  )}
                  <div className="border-t border-gray-200 pt-3 flex items-center justify-between">
                    <span className="font-semibold text-gray-800">Total</span>
                    <span className="text-2xl font-bold text-green-600">{formatCurrency(calculateTotal())}</span>
                  </div>
                  <p className="text-xs text-gray-400">
                    {formData.items.length} {formData.items.length === 1 ? 'item' : 'itens'} • Válido por {formData.validDays} dias
                  </p>
                </div>
              </div>

              {/* Buttons */}
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition font-medium"
                >
                  Criar Orçamento
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {showDetailModal && selectedBudget && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-100 sticky top-0 bg-white z-10">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-gray-800">Orçamento {selectedBudget.number}</h2>
                  <p className="text-sm text-gray-500">{formatDate(selectedBudget.createdAt)}</p>
                </div>
                <button onClick={() => setShowDetailModal(false)} className="p-2 hover:bg-gray-100 rounded-lg transition">
                  <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>

            <div className="p-6 space-y-6">
              {/* Status & Validity */}
              <div className="flex items-center gap-3">
                {(() => {
                  const cfg = getStatusConfig(isExpired(selectedBudget) ? 'expired' : selectedBudget.status);
                  return (
                    <span className={`inline-flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-full font-medium ${cfg.color}`}>
                      <span className={`w-2 h-2 rounded-full ${cfg.dot}`} />
                      {cfg.label}
                    </span>
                  );
                })()}
                <span className="text-sm text-gray-500">Válido até: {formatDate(selectedBudget.validUntil)}</span>
              </div>

              {/* Client */}
              <div className="bg-gray-50 rounded-xl p-4">
                <h4 className="text-sm font-semibold text-gray-800 mb-2">Cliente</h4>
                <p className="font-medium text-gray-800">{selectedBudget.customerName}</p>
                {selectedBudget.customerEmail && <p className="text-sm text-gray-500">{selectedBudget.customerEmail}</p>}
                {selectedBudget.customerPhone && <p className="text-sm text-gray-500">{selectedBudget.customerPhone}</p>}
              </div>

              {/* Items Table */}
              <div>
                <h4 className="text-sm font-semibold text-gray-800 mb-3">Itens</h4>
                <div className="border border-gray-200 rounded-xl overflow-hidden">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50">
                      <tr className="text-xs text-gray-500 uppercase">
                        <th className="px-4 py-2.5 text-left">Produto</th>
                        <th className="px-4 py-2.5 text-center">Qtd</th>
                        <th className="px-4 py-2.5 text-right">Preço Unit.</th>
                        <th className="px-4 py-2.5 text-center">Desc</th>
                        <th className="px-4 py-2.5 text-right">Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {selectedBudget.items.map((item, idx) => (
                        <tr key={idx}>
                          <td className="px-4 py-3 font-medium text-gray-800">{item.productName}</td>
                          <td className="px-4 py-3 text-center text-gray-600">{item.quantity}</td>
                          <td className="px-4 py-3 text-right text-gray-600">{formatCurrency(item.unitPrice)}</td>
                          <td className="px-4 py-3 text-center text-gray-600">{item.discount > 0 ? `${item.discount}%` : '-'}</td>
                          <td className="px-4 py-3 text-right font-semibold text-green-600">
                            {formatCurrency(item.unitPrice * item.quantity * (1 - item.discount / 100))}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Totals */}
              <div className="bg-gray-50 rounded-xl p-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Subtotal</span>
                  <span className="text-gray-800">{formatCurrency(selectedBudget.subtotal)}</span>
                </div>
                {selectedBudget.discount > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Desconto</span>
                    <span className="text-red-500">-{formatCurrency(selectedBudget.discount)}</span>
                  </div>
                )}
                <div className="border-t border-gray-200 pt-2 flex justify-between">
                  <span className="font-semibold text-gray-800">Total</span>
                  <span className="text-xl font-bold text-green-600">{formatCurrency(selectedBudget.total)}</span>
                </div>
              </div>

              {/* Notes */}
              {selectedBudget.notes && (
                <div>
                  <h4 className="text-sm font-semibold text-gray-800 mb-2">Observações</h4>
                  <p className="text-sm text-gray-600 bg-yellow-50 p-4 rounded-xl">{selectedBudget.notes}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Convert to Sale Modal */}
      {showConvertModal && selectedBudget && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl w-full max-w-md">
            <div className="p-6 border-b border-gray-100">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-gray-800">Converter em Venda</h2>
                  <p className="text-sm text-gray-500 mt-0.5">{selectedBudget.number} • {selectedBudget.customerName}</p>
                </div>
                <button
                  onClick={() => setShowConvertModal(false)}
                  className="p-2 hover:bg-gray-100 rounded-lg transition"
                >
                  <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
            <div className="p-6 space-y-4">
              <div className="bg-purple-50 rounded-xl p-4 text-center">
                <p className="text-sm text-purple-600 mb-1">Valor do Orçamento</p>
                <p className="text-2xl font-bold text-purple-700">{formatCurrency(selectedBudget.total)}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Forma de Pagamento *</label>
                <select
                  value={convertData.paymentMethod}
                  onChange={(e) => setConvertData({ ...convertData, paymentMethod: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  required
                >
                  <option value="">Selecione...</option>
                  {paymentMethods.filter(m => m.enabled).map(m => (
                    <option key={m.id} value={m.id}>{m.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Plataforma de Venda *</label>
                <select
                  value={convertData.platform}
                  onChange={(e) => setConvertData({ ...convertData, platform: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  required
                >
                  <option value="">Selecione...</option>
                  {platforms.filter(p => p.enabled).map(p => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowConvertModal(false)}
                  className="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleConvert}
                  disabled={!convertData.paymentMethod || !convertData.platform}
                  className="flex-1 px-4 py-2.5 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Converter em Venda
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
