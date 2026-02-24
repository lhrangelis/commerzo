import { useState } from 'react';
import { useStore } from '../contexts/StoreContext';
import { SaleProduct } from '../types';

export function Sales() {
  const { products, sales, paymentMethods, platforms, addSale, updateSaleStatus, getActivePromotions, calculatePromotionDiscount, promotions, updatePromotion } = useStore();
  const [showModal, setShowModal] = useState(false);
  const [filterStatus, setFilterStatus] = useState('');
  const [filterPlatform, setFilterPlatform] = useState('');

  const [formData, setFormData] = useState({
    customerName: '', customerEmail: '', paymentMethod: '', platform: '', selectedProducts: [] as SaleProduct[], selectedPromotion: ''
  });

  const [selectedProductId, setSelectedProductId] = useState('');
  const [quantity, setQuantity] = useState(1);

  const filteredSales = sales.filter(s => {
    const matchesStatus = !filterStatus || s.status === filterStatus;
    const matchesPlatform = !filterPlatform || s.platform === filterPlatform;
    return matchesStatus && matchesPlatform;
  }).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const handleAddProduct = () => {
    const product = products.find(p => p.id === selectedProductId);
    if (!product || quantity <= 0) return;
    const existingIndex = formData.selectedProducts.findIndex(p => p.productId === selectedProductId);
    if (existingIndex >= 0) {
      const updated = [...formData.selectedProducts];
      updated[existingIndex].quantity += quantity;
      setFormData({ ...formData, selectedProducts: updated });
    } else {
      setFormData({ ...formData, selectedProducts: [...formData.selectedProducts, { productId: product.id, productName: product.name, quantity, price: product.price }] });
    }
    setSelectedProductId(''); setQuantity(1);
  };

  const handleRemoveProduct = (productId: string) => {
    setFormData({ ...formData, selectedProducts: formData.selectedProducts.filter(p => p.productId !== productId) });
  };

  const calculateTotal = () => formData.selectedProducts.reduce((sum, p) => sum + (p.price * p.quantity), 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.selectedProducts.length === 0) { alert('Adicione pelo menos um produto'); return; }
    const promoDiscount = formData.selectedPromotion
      ? calculatePromotionDiscount(formData.selectedPromotion, formData.selectedProducts.map(sp => ({ productId: sp.productId, quantity: sp.quantity, price: sp.price })))
      : 0;
    const finalTotal = calculateTotal() - promoDiscount;

    addSale({
      customerName: formData.customerName,
      customerEmail: formData.customerEmail,
      paymentMethod: formData.paymentMethod,
      platform: formData.platform,
      products: formData.selectedProducts,
      total: finalTotal,
      status: 'pending',
      promotionId: formData.selectedPromotion || undefined,
      promotionDiscount: promoDiscount > 0 ? promoDiscount : undefined,
    });

    // Incrementar uso da promoção
    if (formData.selectedPromotion) {
      const promo = promotions.find(p => p.id === formData.selectedPromotion);
      if (promo) {
        updatePromotion(promo.id, { usageCount: promo.usageCount + 1 });
      }
    }

    setFormData({ customerName: '', customerEmail: '', paymentMethod: '', platform: '', selectedProducts: [], selectedPromotion: '' });
    setShowModal(false);
  };

  const formatCurrency = (value: number) => value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const formatDate = (dateString: string) => new Date(dateString).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300';
      case 'pending': return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/50 dark:text-yellow-300';
      case 'cancelled': return 'bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300';
      default: return 'bg-gray-100 text-gray-700';
    }
  };
  const getStatusLabel = (status: string) => { switch (status) { case 'completed': return 'Concluída'; case 'pending': return 'Pendente'; case 'cancelled': return 'Cancelada'; default: return status; } };

  const inputClasses = "w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white";
  const selectClasses = "px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white";

  return (
    <div className="p-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Vendas</h1>
          <p className="text-gray-500 dark:text-gray-400">Gerencie suas vendas e pedidos</p>
        </div>
        <button onClick={() => setShowModal(true)} className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
          Nova Venda
        </button>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-4 mb-6 transition-colors">
        <div className="flex flex-col md:flex-row gap-4">
          <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className={selectClasses}>
            <option value="">Todos os status</option>
            <option value="pending">Pendente</option>
            <option value="completed">Concluída</option>
            <option value="cancelled">Cancelada</option>
          </select>
          <select value={filterPlatform} onChange={(e) => setFilterPlatform(e.target.value)} className={selectClasses}>
            <option value="">Todas as plataformas</option>
            {platforms.map(p => (<option key={p.id} value={p.id}>{p.name}</option>))}
          </select>
        </div>
      </div>

      {filteredSales.length === 0 ? (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-12 text-center transition-colors">
          <svg className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>
          <h3 className="text-lg font-medium text-gray-800 dark:text-white mb-1">Nenhuma venda encontrada</h3>
          <p className="text-gray-500 dark:text-gray-400">Comece registrando sua primeira venda</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredSales.map((sale) => (
            <div key={sale.id} className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 transition-colors">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
                <div>
                  <div className="flex items-center gap-3 mb-1">
                    <h3 className="font-semibold text-gray-800 dark:text-white">{sale.customerName}</h3>
                    <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(sale.status)}`}>{getStatusLabel(sale.status)}</span>
                  </div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">{sale.customerEmail}</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">{formatDate(sale.createdAt)}</p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-green-600 dark:text-green-400">{formatCurrency(sale.total)}</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {platforms.find(p => p.id === sale.platform)?.name || 'N/A'} • {paymentMethods.find(m => m.id === sale.paymentMethod)?.name || 'N/A'}
                  </p>
                  {sale.promotionId && (
                    <div className="flex items-center gap-1.5 mt-1">
                      <svg className="w-3.5 h-3.5 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                      </svg>
                      <span className="text-xs text-purple-600 dark:text-purple-400 font-medium">
                        {promotions.find(p => p.id === sale.promotionId)?.name || 'Promoção'}
                        {sale.promotionDiscount ? ` (−${formatCurrency(sale.promotionDiscount)})` : ''}
                      </span>
                    </div>
                  )}
                </div>
              </div>
              <div className="border-t border-gray-100 dark:border-gray-700 pt-4">
                <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Produtos:</p>
                <div className="flex flex-wrap gap-2 mb-4">
                  {sale.products.map((p, idx) => (
                    <span key={idx} className="text-sm bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 px-3 py-1 rounded-full">
                      {p.productName} x{p.quantity} - {formatCurrency(p.price * p.quantity)}
                    </span>
                  ))}
                </div>
                <div className="flex gap-2">
                  {sale.status === 'pending' && (
                    <>
                      <button onClick={() => updateSaleStatus(sale.id, 'completed')} className="flex items-center gap-1 px-3 py-1.5 bg-green-50 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded-lg hover:bg-green-100 dark:hover:bg-green-900/50 transition text-sm">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>Concluir
                      </button>
                      <button onClick={() => updateSaleStatus(sale.id, 'cancelled')} className="flex items-center gap-1 px-3 py-1.5 bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/50 transition text-sm">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>Cancelar
                      </button>
                    </>
                  )}
                  {sale.status === 'cancelled' && (
                    <button onClick={() => updateSaleStatus(sale.id, 'pending')} className="flex items-center gap-1 px-3 py-1.5 bg-yellow-50 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400 rounded-lg hover:bg-yellow-100 dark:hover:bg-yellow-900/50 transition text-sm">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>Reabrir
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-100 dark:border-gray-700">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-gray-800 dark:text-white">Nova Venda</h2>
                <button onClick={() => setShowModal(false)} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition">
                  <svg className="w-5 h-5 text-gray-500 dark:text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
              </div>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Nome do Cliente</label><input type="text" value={formData.customerName} onChange={(e) => setFormData({ ...formData, customerName: e.target.value })} className={inputClasses} required /></div>
                <div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email do Cliente</label><input type="email" value={formData.customerEmail} onChange={(e) => setFormData({ ...formData, customerEmail: e.target.value })} className={inputClasses} /></div>
                <div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Forma de Pagamento</label><select value={formData.paymentMethod} onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })} className={inputClasses} required><option value="">Selecione...</option>{paymentMethods.filter(m => m.enabled).map(m => (<option key={m.id} value={m.id}>{m.name}</option>))}</select></div>
                <div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Plataforma</label><select value={formData.platform} onChange={(e) => setFormData({ ...formData, platform: e.target.value })} className={inputClasses} required><option value="">Selecione...</option>{platforms.filter(p => p.enabled).map(p => (<option key={p.id} value={p.id}>{p.name}</option>))}</select></div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Adicionar Produtos</label>
                <div className="flex gap-2">
                  <select value={selectedProductId} onChange={(e) => setSelectedProductId(e.target.value)} className={`flex-1 ${inputClasses}`}>
                    <option value="">Selecione um produto...</option>
                    {products.filter(p => p.stock > 0).map(product => (<option key={product.id} value={product.id}>{product.name} - {formatCurrency(product.price)} (Est: {product.stock})</option>))}
                  </select>
                  <input type="number" min="1" value={quantity} onChange={(e) => setQuantity(parseInt(e.target.value) || 1)} className="w-20 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white" />
                  <button type="button" onClick={handleAddProduct} className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition">Adicionar</button>
                </div>
              </div>
              {formData.selectedProducts.length > 0 && (
                <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4">
                  <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Produtos Selecionados:</p>
                  <div className="space-y-2">
                    {formData.selectedProducts.map((product) => (
                      <div key={product.productId} className="flex items-center justify-between bg-white dark:bg-gray-800 p-3 rounded-lg">
                        <div><p className="font-medium text-gray-800 dark:text-white">{product.productName}</p><p className="text-sm text-gray-500 dark:text-gray-400">{product.quantity}x {formatCurrency(product.price)} = {formatCurrency(product.price * product.quantity)}</p></div>
                        <button type="button" onClick={() => handleRemoveProduct(product.productId)} className="p-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition">
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                        </button>
                      </div>
                    ))}
                  </div>

                  {/* Promoção */}
                  {getActivePromotions().length > 0 && (
                    <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-600">
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        <div className="flex items-center gap-2">
                          <svg className="w-4 h-4 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                          </svg>
                          Aplicar Promoção
                        </div>
                      </label>
                      <select
                        value={formData.selectedPromotion}
                        onChange={(e) => setFormData({ ...formData, selectedPromotion: e.target.value })}
                        className={inputClasses}
                      >
                        <option value="">Nenhuma promoção</option>
                        {getActivePromotions().map(promo => {
                          const discountPreview = calculatePromotionDiscount(
                            promo.id,
                            formData.selectedProducts.map(sp => ({ productId: sp.productId, quantity: sp.quantity, price: sp.price }))
                          );
                          return (
                            <option key={promo.id} value={promo.id}>
                              {promo.name} — {promo.type === 'percentage' ? `${promo.value}% OFF` : promo.type === 'fixed' ? `R$ ${promo.value} OFF` : promo.type === 'buyXgetY' ? `Leve ${(promo.buyQuantity || 2) + (promo.getQuantity || 1)} Pague ${promo.buyQuantity || 2}` : 'Frete Grátis'}
                              {discountPreview > 0 ? ` (−R$ ${discountPreview.toFixed(2)})` : ' (não aplicável)'}
                            </option>
                          );
                        })}
                      </select>

                      {formData.selectedPromotion && (() => {
                        const promoDiscount = calculatePromotionDiscount(
                          formData.selectedPromotion,
                          formData.selectedProducts.map(sp => ({ productId: sp.productId, quantity: sp.quantity, price: sp.price }))
                        );
                        const selectedPromo = promotions.find(p => p.id === formData.selectedPromotion);
                        if (promoDiscount > 0 && selectedPromo) {
                          return (
                            <div className="mt-2 bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 rounded-lg p-3">
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                  <svg className="w-5 h-5 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                  </svg>
                                  <div>
                                    <p className="text-sm font-medium text-purple-700 dark:text-purple-300">{selectedPromo.name}</p>
                                    {selectedPromo.code && <p className="text-xs text-purple-500 dark:text-purple-400 font-mono">Código: {selectedPromo.code}</p>}
                                  </div>
                                </div>
                                <span className="text-lg font-bold text-purple-700 dark:text-purple-300">−{formatCurrency(promoDiscount)}</span>
                              </div>
                            </div>
                          );
                        }
                        if (promoDiscount === 0) {
                          return (
                            <div className="mt-2 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-3">
                              <p className="text-sm text-yellow-700 dark:text-yellow-300">⚠️ Promoção não aplicável aos produtos selecionados ou condições não atendidas.</p>
                            </div>
                          );
                        }
                        return null;
                      })()}
                    </div>
                  )}

                  <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-600 space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-500 dark:text-gray-400">Subtotal:</span>
                      <span className="font-medium text-gray-700 dark:text-gray-300">{formatCurrency(calculateTotal())}</span>
                    </div>
                    {formData.selectedPromotion && (() => {
                      const discount = calculatePromotionDiscount(
                        formData.selectedPromotion,
                        formData.selectedProducts.map(sp => ({ productId: sp.productId, quantity: sp.quantity, price: sp.price }))
                      );
                      if (discount > 0) {
                        return (
                          <div className="flex justify-between items-center">
                            <span className="text-sm text-purple-600 dark:text-purple-400">Desconto da promoção:</span>
                            <span className="font-medium text-purple-600 dark:text-purple-400">−{formatCurrency(discount)}</span>
                          </div>
                        );
                      }
                      return null;
                    })()}
                    <div className="flex justify-between items-center pt-2 border-t border-gray-200 dark:border-gray-600">
                      <span className="font-semibold text-gray-700 dark:text-gray-300">Total:</span>
                      <span className="text-2xl font-bold text-green-600 dark:text-green-400">
                        {formatCurrency(
                          calculateTotal() - (formData.selectedPromotion
                            ? calculatePromotionDiscount(
                                formData.selectedPromotion,
                                formData.selectedProducts.map(sp => ({ productId: sp.productId, quantity: sp.quantity, price: sp.price }))
                              )
                            : 0)
                        )}
                      </span>
                    </div>
                  </div>
                </div>
              )}
              <div className="flex gap-3 pt-4">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition">Cancelar</button>
                <button type="submit" className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition">Registrar Venda</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
