import { useState } from 'react';
import { useStore } from '../contexts/StoreContext';
import { Promotion, PromotionType } from '../types';

export function Promotions() {
  const {
    products,
    promotions,
    sales,
    addPromotion,
    updatePromotion,
    deletePromotion,
    togglePromotion,
  } = useStore();

  const [showModal, setShowModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [editingPromotion, setEditingPromotion] = useState<Promotion | null>(null);
  const [selectedPromotion, setSelectedPromotion] = useState<Promotion | null>(null);
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'inactive' | 'expired'>('all');
  const [searchTerm, setSearchTerm] = useState('');

  const categories = [...new Set(products.map(p => p.category))].filter(Boolean);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    type: 'percentage' as PromotionType,
    value: '',
    buyQuantity: '2',
    getQuantity: '1',
    minPurchase: '',
    maxDiscount: '',
    productIds: [] as string[],
    categoryFilter: '',
    startDate: new Date().toISOString().split('T')[0],
    endDate: '',
    usageLimit: '',
    code: '',
    enabled: true,
  });

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      type: 'percentage',
      value: '',
      buyQuantity: '2',
      getQuantity: '1',
      minPurchase: '',
      maxDiscount: '',
      productIds: [],
      categoryFilter: '',
      startDate: new Date().toISOString().split('T')[0],
      endDate: '',
      usageLimit: '',
      code: '',
      enabled: true,
    });
    setEditingPromotion(null);
  };

  const handleOpenModal = (promo?: Promotion) => {
    if (promo) {
      setEditingPromotion(promo);
      setFormData({
        name: promo.name,
        description: promo.description,
        type: promo.type,
        value: promo.value.toString(),
        buyQuantity: (promo.buyQuantity || 2).toString(),
        getQuantity: (promo.getQuantity || 1).toString(),
        minPurchase: promo.minPurchase?.toString() || '',
        maxDiscount: promo.maxDiscount?.toString() || '',
        productIds: promo.productIds,
        categoryFilter: promo.categoryFilter || '',
        startDate: promo.startDate.split('T')[0],
        endDate: promo.endDate.split('T')[0],
        usageLimit: promo.usageLimit?.toString() || '',
        code: promo.code || '',
        enabled: promo.enabled,
      });
    } else {
      resetForm();
    }
    setShowModal(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.value || !formData.endDate) {
      alert('Preencha todos os campos obrigatórios');
      return;
    }

    const promoData = {
      name: formData.name,
      description: formData.description,
      type: formData.type,
      value: parseFloat(formData.value) || 0,
      buyQuantity: formData.type === 'buyXgetY' ? parseInt(formData.buyQuantity) || 2 : undefined,
      getQuantity: formData.type === 'buyXgetY' ? parseInt(formData.getQuantity) || 1 : undefined,
      minPurchase: formData.minPurchase ? parseFloat(formData.minPurchase) : undefined,
      maxDiscount: formData.maxDiscount ? parseFloat(formData.maxDiscount) : undefined,
      productIds: formData.productIds,
      categoryFilter: formData.categoryFilter || undefined,
      startDate: new Date(formData.startDate).toISOString(),
      endDate: new Date(formData.endDate + 'T23:59:59').toISOString(),
      usageLimit: formData.usageLimit ? parseInt(formData.usageLimit) : undefined,
      code: formData.code || undefined,
      enabled: formData.enabled,
    };

    if (editingPromotion) {
      updatePromotion(editingPromotion.id, promoData);
    } else {
      addPromotion(promoData);
    }
    setShowModal(false);
    resetForm();
  };

  const handleProductToggle = (productId: string) => {
    setFormData(prev => ({
      ...prev,
      productIds: prev.productIds.includes(productId)
        ? prev.productIds.filter(id => id !== productId)
        : [...prev.productIds, productId],
    }));
  };

  const getPromotionStatus = (promo: Promotion) => {
    const now = new Date();
    const start = new Date(promo.startDate);
    const end = new Date(promo.endDate);
    if (!promo.enabled) return 'inactive';
    if (now < start) return 'scheduled';
    if (now > end) return 'expired';
    if (promo.usageLimit && promo.usageCount >= promo.usageLimit) return 'exhausted';
    return 'active';
  };

  const getStatusConfig = (status: string) => {
    switch (status) {
      case 'active':
        return { label: 'Ativa', color: 'bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300', dot: 'bg-green-500' };
      case 'inactive':
        return { label: 'Inativa', color: 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300', dot: 'bg-gray-400' };
      case 'scheduled':
        return { label: 'Agendada', color: 'bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300', dot: 'bg-blue-500' };
      case 'expired':
        return { label: 'Expirada', color: 'bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300', dot: 'bg-red-500' };
      case 'exhausted':
        return { label: 'Esgotada', color: 'bg-orange-100 text-orange-700 dark:bg-orange-900/50 dark:text-orange-300', dot: 'bg-orange-500' };
      default:
        return { label: status, color: 'bg-gray-100 text-gray-700', dot: 'bg-gray-400' };
    }
  };

  const getTypeConfig = (type: PromotionType) => {
    switch (type) {
      case 'percentage':
        return { label: 'Desconto %', icon: 'M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z', gradient: 'from-emerald-500 to-green-600' };
      case 'fixed':
        return { label: 'Valor Fixo', icon: 'M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z', gradient: 'from-blue-500 to-indigo-600' };
      case 'buyXgetY':
        return { label: 'Leve X Pague Y', icon: 'M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7', gradient: 'from-purple-500 to-pink-600' };
      case 'freeShipping':
        return { label: 'Frete Grátis', icon: 'M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4', gradient: 'from-orange-500 to-red-600' };
      default:
        return { label: type, icon: '', gradient: 'from-gray-500 to-gray-600' };
    }
  };

  const getDiscountDisplay = (promo: Promotion) => {
    switch (promo.type) {
      case 'percentage':
        return `${promo.value}% OFF`;
      case 'fixed':
        return `R$ ${promo.value.toFixed(2)} OFF`;
      case 'buyXgetY':
        return `Leve ${(promo.buyQuantity || 2) + (promo.getQuantity || 1)} Pague ${promo.buyQuantity || 2}`;
      case 'freeShipping':
        return 'Frete Grátis';
      default:
        return '';
    }
  };

  const filteredPromotions = promotions.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (p.code && p.code.toLowerCase().includes(searchTerm.toLowerCase()));
    const status = getPromotionStatus(p);
    let matchesFilter = true;
    if (filterStatus === 'active') matchesFilter = status === 'active';
    else if (filterStatus === 'inactive') matchesFilter = status === 'inactive';
    else if (filterStatus === 'expired') matchesFilter = status === 'expired' || status === 'exhausted';
    return matchesSearch && matchesFilter;
  }).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  // Stats
  const now = new Date();
  const activeCount = promotions.filter(p => getPromotionStatus(p) === 'active').length;
  const scheduledCount = promotions.filter(p => getPromotionStatus(p) === 'scheduled').length;
  const expiredCount = promotions.filter(p => getPromotionStatus(p) === 'expired' || getPromotionStatus(p) === 'exhausted').length;
  const totalUsage = promotions.reduce((sum, p) => sum + p.usageCount, 0);
  const salesWithPromo = sales.filter(s => s.promotionId).length;
  const totalPromotionSavings = sales.filter(s => s.promotionDiscount).reduce((sum, s) => sum + (s.promotionDiscount || 0), 0);

  const formatCurrency = (value: number) => value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const formatDate = (dateString: string) => new Date(dateString).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });

  // Suppress unused warnings - they are used
  void now;

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Promoções</h1>
          <p className="text-gray-500 dark:text-gray-400">Crie e gerencie promoções para seus produtos</p>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-5 py-2.5 rounded-lg hover:from-indigo-700 hover:to-purple-700 transition shadow-sm"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Nova Promoção
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-4 transition-colors">
          <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider">Total</p>
          <p className="text-2xl font-bold text-gray-800 dark:text-white mt-1">{promotions.length}</p>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-4 transition-colors">
          <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider">Ativas</p>
          <p className="text-2xl font-bold text-green-600 dark:text-green-400 mt-1">{activeCount}</p>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-4 transition-colors">
          <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider">Agendadas</p>
          <p className="text-2xl font-bold text-blue-600 dark:text-blue-400 mt-1">{scheduledCount}</p>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-4 transition-colors">
          <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider">Expiradas</p>
          <p className="text-2xl font-bold text-red-600 dark:text-red-400 mt-1">{expiredCount}</p>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-4 transition-colors">
          <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider">Vendas c/ Promo</p>
          <p className="text-2xl font-bold text-purple-600 dark:text-purple-400 mt-1">{salesWithPromo || totalUsage}</p>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-4 transition-colors">
          <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider">Economia Total</p>
          <p className="text-lg font-bold text-emerald-600 dark:text-emerald-400 mt-1">{formatCurrency(totalPromotionSavings)}</p>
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
              placeholder="Buscar por nome, descrição ou código..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400"
            />
          </div>
          <div className="flex gap-2">
            {(['all', 'active', 'inactive', 'expired'] as const).map((status) => (
              <button
                key={status}
                onClick={() => setFilterStatus(status)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                  filterStatus === status
                    ? 'bg-indigo-600 text-white'
                    : 'bg-white dark:bg-gray-700 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-600'
                }`}
              >
                {status === 'all' ? 'Todas' : status === 'active' ? 'Ativas' : status === 'inactive' ? 'Inativas' : 'Expiradas'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Promotions List */}
      {filteredPromotions.length === 0 ? (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-12 text-center transition-colors">
          <div className="h-16 w-16 bg-gradient-to-r from-indigo-100 to-purple-100 dark:from-indigo-900/30 dark:to-purple-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-800 dark:text-white mb-1">Nenhuma promoção encontrada</h3>
          <p className="text-gray-500 dark:text-gray-400">Crie sua primeira promoção para começar a oferecer descontos</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredPromotions.map((promo) => {
            const status = getPromotionStatus(promo);
            const statusConfig = getStatusConfig(status);
            const typeConfig = getTypeConfig(promo.type);
            const eligibleProducts = promo.productIds.length > 0
              ? products.filter(p => promo.productIds.includes(p.id))
              : [];
            const daysLeft = Math.max(0, Math.ceil((new Date(promo.endDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24)));

            return (
              <div
                key={promo.id}
                className={`bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden hover:shadow-lg transition-all ${
                  !promo.enabled ? 'opacity-60' : ''
                }`}
              >
                {/* Gradient Header */}
                <div className={`bg-gradient-to-r ${typeConfig.gradient} p-4 relative`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 bg-white/20 rounded-lg flex items-center justify-center">
                        <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={typeConfig.icon} />
                        </svg>
                      </div>
                      <div>
                        <p className="text-white/80 text-xs uppercase tracking-wider">{typeConfig.label}</p>
                        <p className="text-white text-lg font-bold">{getDiscountDisplay(promo)}</p>
                      </div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" checked={promo.enabled} onChange={() => togglePromotion(promo.id)} className="sr-only peer" />
                      <div className="w-11 h-6 bg-white/30 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-white/30 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-white/50"></div>
                    </label>
                  </div>
                  {promo.code && (
                    <div className="mt-3 inline-flex items-center gap-1.5 bg-white/20 rounded-lg px-3 py-1">
                      <svg className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
                      </svg>
                      <span className="text-white text-xs font-mono font-bold tracking-wider">{promo.code}</span>
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className="p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="font-semibold text-gray-800 dark:text-white">{promo.name}</h3>
                      {promo.description && (
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5 line-clamp-2">{promo.description}</p>
                      )}
                    </div>
                    <span className={`inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full font-medium ${statusConfig.color}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${statusConfig.dot}`} />
                      {statusConfig.label}
                    </span>
                  </div>

                  {/* Details */}
                  <div className="space-y-2 mb-4">
                    <div className="flex items-center gap-2 text-sm">
                      <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      <span className="text-gray-600 dark:text-gray-400">
                        {formatDate(promo.startDate)} → {formatDate(promo.endDate)}
                      </span>
                    </div>

                    {status === 'active' && (
                      <div className="flex items-center gap-2 text-sm">
                        <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span className={`font-medium ${daysLeft <= 3 ? 'text-red-500' : daysLeft <= 7 ? 'text-yellow-500' : 'text-green-500'}`}>
                          {daysLeft} {daysLeft === 1 ? 'dia restante' : 'dias restantes'}
                        </span>
                      </div>
                    )}

                    {promo.usageLimit && (
                      <div className="flex items-center gap-2 text-sm">
                        <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                        </svg>
                        <span className="text-gray-600 dark:text-gray-400">
                          {promo.usageCount}/{promo.usageLimit} usos
                        </span>
                        <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full h-1.5 ml-1">
                          <div
                            className={`h-1.5 rounded-full transition-all ${
                              promo.usageCount / promo.usageLimit > 0.8 ? 'bg-red-500' : 'bg-indigo-500'
                            }`}
                            style={{ width: `${Math.min(100, (promo.usageCount / promo.usageLimit) * 100)}%` }}
                          />
                        </div>
                      </div>
                    )}

                    {promo.minPurchase && (
                      <div className="flex items-center gap-2 text-sm">
                        <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                        </svg>
                        <span className="text-gray-600 dark:text-gray-400">
                          Compra mínima: {formatCurrency(promo.minPurchase)}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Eligible Products */}
                  {eligibleProducts.length > 0 && (
                    <div className="mb-4">
                      <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">Produtos participantes</p>
                      <div className="flex flex-wrap gap-1">
                        {eligibleProducts.slice(0, 3).map(p => (
                          <span key={p.id} className="text-xs bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 px-2 py-1 rounded-full">
                            {p.name}
                          </span>
                        ))}
                        {eligibleProducts.length > 3 && (
                          <span className="text-xs bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 px-2 py-1 rounded-full">
                            +{eligibleProducts.length - 3} mais
                          </span>
                        )}
                      </div>
                    </div>
                  )}

                  {promo.productIds.length === 0 && (
                    <div className="mb-4">
                      <span className="text-xs bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-300 px-2.5 py-1 rounded-full">
                        ✨ Válida para todos os produtos
                      </span>
                    </div>
                  )}

                  {promo.categoryFilter && (
                    <div className="mb-4">
                      <span className="text-xs bg-purple-50 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 px-2.5 py-1 rounded-full">
                        📂 Categoria: {promo.categoryFilter}
                      </span>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex gap-2 pt-3 border-t border-gray-100 dark:border-gray-700">
                    <button
                      onClick={() => { setSelectedPromotion(promo); setShowDetailModal(true); }}
                      className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-gray-50 dark:bg-gray-700/50 text-gray-600 dark:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition text-sm"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                      Ver
                    </button>
                    <button
                      onClick={() => handleOpenModal(promo)}
                      className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-lg hover:bg-indigo-100 dark:hover:bg-indigo-900/50 transition text-sm"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                      Editar
                    </button>
                    <button
                      onClick={() => { if (confirm('Deseja excluir esta promoção?')) deletePromotion(promo.id); }}
                      className="flex items-center justify-center px-3 py-2 bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/50 transition"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-100 dark:border-gray-700 sticky top-0 bg-white dark:bg-gray-800 z-10">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-gray-800 dark:text-white">
                    {editingPromotion ? 'Editar Promoção' : 'Nova Promoção'}
                  </h2>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">Configure os detalhes da promoção</p>
                </div>
                <button onClick={() => { setShowModal(false); resetForm(); }} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition">
                  <svg className="w-5 h-5 text-gray-500 dark:text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              {/* Basic Info */}
              <div>
                <h3 className="text-sm font-semibold text-gray-800 dark:text-white mb-3 flex items-center gap-2">
                  <svg className="w-4 h-4 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                  </svg>
                  Informações Básicas
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Nome da Promoção *</label>
                    <input
                      type="text" value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                      placeholder="Ex: Black Friday 2024" required
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Descrição</label>
                    <textarea
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      rows={2}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                      placeholder="Descrição opcional da promoção"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Código Promocional</label>
                    <input
                      type="text" value={formData.code}
                      onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white font-mono"
                      placeholder="Ex: PROMO20"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Limite de Usos</label>
                    <input
                      type="number" min="0" value={formData.usageLimit}
                      onChange={(e) => setFormData({ ...formData, usageLimit: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                      placeholder="Ilimitado"
                    />
                  </div>
                </div>
              </div>

              {/* Type & Value */}
              <div>
                <h3 className="text-sm font-semibold text-gray-800 dark:text-white mb-3 flex items-center gap-2">
                  <svg className="w-4 h-4 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  Tipo de Desconto
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
                  {(['percentage', 'fixed', 'buyXgetY', 'freeShipping'] as const).map((type) => {
                    const config = getTypeConfig(type);
                    return (
                      <button
                        key={type} type="button"
                        onClick={() => setFormData({ ...formData, type })}
                        className={`p-3 rounded-xl border-2 transition-all ${
                          formData.type === type
                            ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/30'
                            : 'border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500'
                        }`}
                      >
                        <div className={`h-8 w-8 bg-gradient-to-r ${config.gradient} rounded-lg flex items-center justify-center mx-auto mb-2`}>
                          <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={config.icon} />
                          </svg>
                        </div>
                        <p className={`text-xs font-medium text-center ${
                          formData.type === type ? 'text-indigo-700 dark:text-indigo-300' : 'text-gray-600 dark:text-gray-400'
                        }`}>
                          {config.label}
                        </p>
                      </button>
                    );
                  })}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      {formData.type === 'percentage' ? 'Percentual de Desconto (%) *' :
                       formData.type === 'fixed' ? 'Valor do Desconto (R$) *' :
                       formData.type === 'freeShipping' ? 'Valor do Frete (R$) *' :
                       'Valor *'}
                    </label>
                    <input
                      type="number" step="0.01" min="0" value={formData.value}
                      onChange={(e) => setFormData({ ...formData, value: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                      placeholder={formData.type === 'percentage' ? 'Ex: 20' : 'Ex: 50.00'} required
                    />
                  </div>

                  {formData.type === 'buyXgetY' && (
                    <>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Compre (quantidade)</label>
                        <input
                          type="number" min="1" value={formData.buyQuantity}
                          onChange={(e) => setFormData({ ...formData, buyQuantity: e.target.value })}
                          className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Ganhe (quantidade)</label>
                        <input
                          type="number" min="1" value={formData.getQuantity}
                          onChange={(e) => setFormData({ ...formData, getQuantity: e.target.value })}
                          className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                        />
                      </div>
                    </>
                  )}

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Compra Mínima (R$)</label>
                    <input
                      type="number" step="0.01" min="0" value={formData.minPurchase}
                      onChange={(e) => setFormData({ ...formData, minPurchase: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                      placeholder="Opcional"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Desconto Máximo (R$)</label>
                    <input
                      type="number" step="0.01" min="0" value={formData.maxDiscount}
                      onChange={(e) => setFormData({ ...formData, maxDiscount: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                      placeholder="Opcional"
                    />
                  </div>
                </div>
              </div>

              {/* Date Range */}
              <div>
                <h3 className="text-sm font-semibold text-gray-800 dark:text-white mb-3 flex items-center gap-2">
                  <svg className="w-4 h-4 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  Período de Validade
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Data Início *</label>
                    <input
                      type="date" value={formData.startDate}
                      onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Data Fim *</label>
                    <input
                      type="date" value={formData.endDate}
                      onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Product Selection */}
              <div>
                <h3 className="text-sm font-semibold text-gray-800 dark:text-white mb-3 flex items-center gap-2">
                  <svg className="w-4 h-4 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                  </svg>
                  Produtos Participantes
                </h3>

                <div className="mb-3">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Filtrar por Categoria</label>
                  <select
                    value={formData.categoryFilter}
                    onChange={(e) => setFormData({ ...formData, categoryFilter: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  >
                    <option value="">Todas as categorias</option>
                    {categories.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">
                  Selecione os produtos participantes. Se nenhum for selecionado, a promoção será válida para todos os produtos.
                </p>
                <div className="max-h-48 overflow-y-auto border border-gray-200 dark:border-gray-700 rounded-xl p-3 space-y-1">
                  {products
                    .filter(p => !formData.categoryFilter || p.category === formData.categoryFilter)
                    .map(product => (
                    <label
                      key={product.id}
                      className={`flex items-center gap-3 p-2 rounded-lg cursor-pointer transition ${
                        formData.productIds.includes(product.id)
                          ? 'bg-indigo-50 dark:bg-indigo-900/30'
                          : 'hover:bg-gray-50 dark:hover:bg-gray-700/50'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={formData.productIds.includes(product.id)}
                        onChange={() => handleProductToggle(product.id)}
                        className="h-4 w-4 text-indigo-600 rounded focus:ring-indigo-500"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-800 dark:text-white truncate">{product.name}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">{product.category} • {formatCurrency(product.price)}</p>
                      </div>
                    </label>
                  ))}
                </div>
                {formData.productIds.length > 0 && (
                  <p className="text-xs text-indigo-600 dark:text-indigo-400 mt-2">
                    {formData.productIds.length} {formData.productIds.length === 1 ? 'produto selecionado' : 'produtos selecionados'}
                  </p>
                )}
              </div>

              {/* Buttons */}
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => { setShowModal(false); resetForm(); }}
                  className="flex-1 px-4 py-2.5 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg hover:from-indigo-700 hover:to-purple-700 transition font-medium"
                >
                  {editingPromotion ? 'Salvar Alterações' : 'Criar Promoção'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {showDetailModal && selectedPromotion && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className={`bg-gradient-to-r ${getTypeConfig(selectedPromotion.type).gradient} p-6 rounded-t-2xl`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white/80 text-sm">Detalhes da Promoção</p>
                  <h2 className="text-2xl font-bold text-white">{selectedPromotion.name}</h2>
                </div>
                <button onClick={() => setShowDetailModal(false)} className="p-2 bg-white/20 hover:bg-white/30 rounded-lg transition">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <div className="mt-4 flex items-center gap-4">
                <div className="bg-white/20 rounded-xl px-4 py-2">
                  <p className="text-white text-xl font-bold">{getDiscountDisplay(selectedPromotion)}</p>
                </div>
                {selectedPromotion.code && (
                  <div className="bg-white/20 rounded-xl px-4 py-2">
                    <p className="text-white/80 text-xs">Código</p>
                    <p className="text-white font-mono font-bold">{selectedPromotion.code}</p>
                  </div>
                )}
                <div className="bg-white/20 rounded-xl px-4 py-2">
                  <p className="text-white/80 text-xs">Status</p>
                  <p className="text-white font-medium">{getStatusConfig(getPromotionStatus(selectedPromotion)).label}</p>
                </div>
              </div>
            </div>

            <div className="p-6 space-y-6">
              {selectedPromotion.description && (
                <div>
                  <h4 className="text-sm font-semibold text-gray-800 dark:text-white mb-2">Descrição</h4>
                  <p className="text-gray-600 dark:text-gray-400">{selectedPromotion.description}</p>
                </div>
              )}

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-gray-50 dark:bg-gray-700/50 rounded-xl p-3">
                  <p className="text-xs text-gray-500 dark:text-gray-400">Início</p>
                  <p className="font-medium text-gray-800 dark:text-white">{formatDate(selectedPromotion.startDate)}</p>
                </div>
                <div className="bg-gray-50 dark:bg-gray-700/50 rounded-xl p-3">
                  <p className="text-xs text-gray-500 dark:text-gray-400">Término</p>
                  <p className="font-medium text-gray-800 dark:text-white">{formatDate(selectedPromotion.endDate)}</p>
                </div>
                <div className="bg-gray-50 dark:bg-gray-700/50 rounded-xl p-3">
                  <p className="text-xs text-gray-500 dark:text-gray-400">Usos</p>
                  <p className="font-medium text-gray-800 dark:text-white">
                    {selectedPromotion.usageCount}{selectedPromotion.usageLimit ? `/${selectedPromotion.usageLimit}` : ''}
                  </p>
                </div>
                <div className="bg-gray-50 dark:bg-gray-700/50 rounded-xl p-3">
                  <p className="text-xs text-gray-500 dark:text-gray-400">Criada em</p>
                  <p className="font-medium text-gray-800 dark:text-white">{formatDate(selectedPromotion.createdAt)}</p>
                </div>
              </div>

              {(selectedPromotion.minPurchase || selectedPromotion.maxDiscount) && (
                <div className="grid grid-cols-2 gap-4">
                  {selectedPromotion.minPurchase && (
                    <div className="bg-yellow-50 dark:bg-yellow-900/20 rounded-xl p-3">
                      <p className="text-xs text-yellow-600 dark:text-yellow-400">Compra Mínima</p>
                      <p className="font-bold text-yellow-700 dark:text-yellow-300">{formatCurrency(selectedPromotion.minPurchase)}</p>
                    </div>
                  )}
                  {selectedPromotion.maxDiscount && (
                    <div className="bg-red-50 dark:bg-red-900/20 rounded-xl p-3">
                      <p className="text-xs text-red-600 dark:text-red-400">Desconto Máximo</p>
                      <p className="font-bold text-red-700 dark:text-red-300">{formatCurrency(selectedPromotion.maxDiscount)}</p>
                    </div>
                  )}
                </div>
              )}

              <div>
                <h4 className="text-sm font-semibold text-gray-800 dark:text-white mb-2">Produtos Participantes</h4>
                {selectedPromotion.productIds.length === 0 ? (
                  <div className="bg-green-50 dark:bg-green-900/20 rounded-xl p-4 text-center">
                    <p className="text-green-700 dark:text-green-300 font-medium">✨ Válida para todos os produtos</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {selectedPromotion.productIds.map(pId => {
                      const product = products.find(p => p.id === pId);
                      return product ? (
                        <div key={pId} className="flex items-center gap-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg p-3">
                          <div className="h-10 w-10 bg-gray-200 dark:bg-gray-600 rounded-lg overflow-hidden flex-shrink-0">
                            <img src={product.image} alt={product.name} className="h-full w-full object-cover"
                              onError={(e) => { (e.target as HTMLImageElement).src = 'https://via.placeholder.com/40?text=?'; }} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-800 dark:text-white truncate">{product.name}</p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">{formatCurrency(product.price)}</p>
                          </div>
                        </div>
                      ) : null;
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
