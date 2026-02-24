import { useState } from 'react';
import { useStore } from '../contexts/StoreContext';
import { Customer } from '../types';

export function Customers() {
  const { customers, sales, addCustomer, updateCustomer, deleteCustomer } = useStore();
  const [showModal, setShowModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'person' | 'company'>('all');
  const [filterTag, setFilterTag] = useState('');

  const emptyForm = {
    name: '', email: '', phone: '', document: '', type: 'person' as Customer['type'],
    address: { street: '', number: '', complement: '', neighborhood: '', city: '', state: '', zipCode: '' },
    notes: '', tags: [] as string[], newTag: ''
  };
  const [formData, setFormData] = useState(emptyForm);

  const allTags = [...new Set(customers.flatMap(c => c.tags))].filter(Boolean);

  // Enrich customers with sales data
  const enrichedCustomers = customers.map(c => {
    const customerSales = sales.filter(s =>
      s.customerName.toLowerCase() === c.name.toLowerCase() ||
      (s.customerEmail && s.customerEmail.toLowerCase() === c.email.toLowerCase())
    );
    const completedSales = customerSales.filter(s => s.status === 'completed');
    return {
      ...c,
      totalPurchases: completedSales.length,
      totalSpent: completedSales.reduce((sum, s) => sum + s.total, 0),
      lastPurchase: customerSales.length > 0
        ? customerSales.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0].createdAt
        : c.lastPurchase
    };
  });

  const filteredCustomers = enrichedCustomers.filter(c => {
    const matchesSearch = c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.phone.includes(searchTerm) ||
      c.document.includes(searchTerm);
    const matchesType = filterType === 'all' || c.type === filterType;
    const matchesTag = !filterTag || c.tags.includes(filterTag);
    return matchesSearch && matchesType && matchesTag;
  }).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const handleOpenModal = (customer?: Customer) => {
    if (customer) {
      setEditingCustomer(customer);
      setFormData({
        name: customer.name, email: customer.email, phone: customer.phone,
        document: customer.document, type: customer.type,
        address: { ...customer.address }, notes: customer.notes,
        tags: [...customer.tags], newTag: ''
      });
    } else {
      setEditingCustomer(null);
      setFormData({ ...emptyForm });
    }
    setShowModal(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) { alert('Nome é obrigatório'); return; }
    const data = {
      name: formData.name, email: formData.email, phone: formData.phone,
      document: formData.document, type: formData.type,
      address: formData.address, notes: formData.notes, tags: formData.tags
    };
    if (editingCustomer) {
      updateCustomer(editingCustomer.id, data);
    } else {
      addCustomer(data);
    }
    setShowModal(false);
    setFormData({ ...emptyForm });
    setEditingCustomer(null);
  };

  const handleAddTag = () => {
    const tag = formData.newTag.trim();
    if (tag && !formData.tags.includes(tag)) {
      setFormData({ ...formData, tags: [...formData.tags, tag], newTag: '' });
    }
  };

  const handleRemoveTag = (tag: string) => {
    setFormData({ ...formData, tags: formData.tags.filter(t => t !== tag) });
  };

  const openDetail = (customer: Customer) => {
    const enriched = enrichedCustomers.find(c => c.id === customer.id);
    setSelectedCustomer(enriched || customer);
    setShowDetailModal(true);
  };

  const getCustomerSales = (customer: Customer) => {
    return sales.filter(s =>
      s.customerName.toLowerCase() === customer.name.toLowerCase() ||
      (s.customerEmail && customer.email && s.customerEmail.toLowerCase() === customer.email.toLowerCase())
    ).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  };

  const formatCurrency = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const formatDate = (d: string) => new Date(d).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
  const formatDateFull = (d: string) => new Date(d).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  const formatDocument = (doc: string, type: string) => {
    if (!doc) return '—';
    if (type === 'person' && doc.length === 11) {
      return doc.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
    }
    if (type === 'company' && doc.length === 14) {
      return doc.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, '$1.$2.$3/$4-$5');
    }
    return doc;
  };

  // Stats
  const totalCustomers = customers.length;
  const personCount = customers.filter(c => c.type === 'person').length;
  const companyCount = customers.filter(c => c.type === 'company').length;
  const totalRevenue = enrichedCustomers.reduce((sum, c) => sum + c.totalSpent, 0);
  const avgTicket = totalCustomers > 0 ? totalRevenue / Math.max(1, enrichedCustomers.filter(c => c.totalPurchases > 0).length) : 0;
  const activeCustomers = enrichedCustomers.filter(c => c.totalPurchases > 0).length;

  const inputClasses = "w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400";

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Clientes</h1>
          <p className="text-gray-500 dark:text-gray-400">Gerencie sua base de clientes</p>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="flex items-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-lg hover:bg-indigo-700 transition shadow-sm"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Novo Cliente
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
        <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl p-4 text-white">
          <p className="text-indigo-100 text-xs">Total de Clientes</p>
          <p className="text-2xl font-bold">{totalCustomers}</p>
        </div>
        <div className="bg-gradient-to-r from-blue-500 to-cyan-600 rounded-xl p-4 text-white">
          <p className="text-blue-100 text-xs">Pessoa Física</p>
          <p className="text-2xl font-bold">{personCount}</p>
        </div>
        <div className="bg-gradient-to-r from-orange-500 to-amber-600 rounded-xl p-4 text-white">
          <p className="text-orange-100 text-xs">Pessoa Jurídica</p>
          <p className="text-2xl font-bold">{companyCount}</p>
        </div>
        <div className="bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl p-4 text-white">
          <p className="text-green-100 text-xs">Clientes Ativos</p>
          <p className="text-2xl font-bold">{activeCustomers}</p>
        </div>
        <div className="bg-gradient-to-r from-pink-500 to-rose-600 rounded-xl p-4 text-white">
          <p className="text-pink-100 text-xs">Receita Total</p>
          <p className="text-lg font-bold">{formatCurrency(totalRevenue)}</p>
        </div>
        <div className="bg-gradient-to-r from-teal-500 to-emerald-600 rounded-xl p-4 text-white">
          <p className="text-teal-100 text-xs">Ticket Médio</p>
          <p className="text-lg font-bold">{formatCurrency(avgTicket)}</p>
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
              placeholder="Buscar por nome, email, telefone ou documento..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400"
            />
          </div>
          <div className="flex gap-2">
            {(['all', 'person', 'company'] as const).map(type => (
              <button
                key={type}
                onClick={() => setFilterType(type)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                  filterType === type
                    ? 'bg-indigo-600 text-white'
                    : 'bg-white dark:bg-gray-700 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-600'
                }`}
              >
                {type === 'all' ? 'Todos' : type === 'person' ? 'Pessoa Física' : 'Pessoa Jurídica'}
              </button>
            ))}
          </div>
          {allTags.length > 0 && (
            <select
              value={filterTag}
              onChange={(e) => setFilterTag(e.target.value)}
              className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            >
              <option value="">Todas as tags</option>
              {allTags.map(tag => (
                <option key={tag} value={tag}>{tag}</option>
              ))}
            </select>
          )}
        </div>
      </div>

      {/* Customer List */}
      {filteredCustomers.length === 0 ? (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-12 text-center transition-colors">
          <div className="h-16 w-16 bg-indigo-100 dark:bg-indigo-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-800 dark:text-white mb-1">Nenhum cliente encontrado</h3>
          <p className="text-gray-500 dark:text-gray-400">Comece cadastrando seu primeiro cliente</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredCustomers.map((customer) => {
            return (
              <div key={customer.id} className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden hover:shadow-md transition-all">
                <div className="p-5">
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    {/* Left: Info */}
                    <div className="flex items-start gap-4">
                      <div className={`h-14 w-14 rounded-xl flex items-center justify-center text-white font-bold text-lg flex-shrink-0 ${
                        customer.type === 'company'
                          ? 'bg-gradient-to-br from-orange-500 to-amber-600'
                          : 'bg-gradient-to-br from-indigo-500 to-purple-600'
                      }`}>
                        {customer.type === 'company' ? (
                          <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                          </svg>
                        ) : customer.name.charAt(0).toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 mb-1 flex-wrap">
                          <h3 className="font-semibold text-gray-800 dark:text-white text-lg">{customer.name}</h3>
                          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                            customer.type === 'company'
                              ? 'bg-orange-100 text-orange-700 dark:bg-orange-900/50 dark:text-orange-300'
                              : 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300'
                          }`}>
                            {customer.type === 'company' ? 'Empresa' : 'Pessoa Física'}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-gray-500 dark:text-gray-400">
                          {customer.email && (
                            <span className="flex items-center gap-1.5">
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                              </svg>
                              {customer.email}
                            </span>
                          )}
                          {customer.phone && (
                            <span className="flex items-center gap-1.5">
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                              </svg>
                              {customer.phone}
                            </span>
                          )}
                          {customer.document && (
                            <span className="flex items-center gap-1.5">
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2" />
                              </svg>
                              {formatDocument(customer.document, customer.type)}
                            </span>
                          )}
                        </div>
                        {customer.address.city && (
                          <p className="text-xs text-gray-400 dark:text-gray-500 mt-1 flex items-center gap-1">
                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                            {customer.address.city}{customer.address.state ? `, ${customer.address.state}` : ''}
                          </p>
                        )}
                        {customer.tags.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-2">
                            {customer.tags.map(tag => (
                              <span key={tag} className="text-xs bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 px-2 py-0.5 rounded-full">
                                {tag}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Right: Stats & Actions */}
                    <div className="flex flex-col items-end gap-3 flex-shrink-0">
                      <div className="grid grid-cols-3 gap-4 text-center">
                        <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg px-4 py-2">
                          <p className="text-xs text-gray-500 dark:text-gray-400">Compras</p>
                          <p className="text-lg font-bold text-gray-800 dark:text-white">{customer.totalPurchases}</p>
                        </div>
                        <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg px-4 py-2">
                          <p className="text-xs text-gray-500 dark:text-gray-400">Total Gasto</p>
                          <p className="text-lg font-bold text-green-600 dark:text-green-400">{formatCurrency(customer.totalSpent)}</p>
                        </div>
                        <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg px-4 py-2">
                          <p className="text-xs text-gray-500 dark:text-gray-400">Última</p>
                          <p className="text-sm font-medium text-gray-600 dark:text-gray-300">
                            {customer.lastPurchase ? formatDate(customer.lastPurchase) : '—'}
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => openDetail(customer)}
                          className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-50 dark:bg-gray-700/50 text-gray-600 dark:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition text-sm"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                          </svg>
                          Ver
                        </button>
                        <button
                          onClick={() => handleOpenModal(customer)}
                          className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-lg hover:bg-indigo-100 dark:hover:bg-indigo-900/50 transition text-sm"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                          Editar
                        </button>
                        <button
                          onClick={() => { if (confirm(`Deseja excluir o cliente "${customer.name}"?`)) deleteCustomer(customer.id); }}
                          className="flex items-center gap-1.5 px-3 py-1.5 bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/50 transition text-sm"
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

      {/* Create / Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-100 dark:border-gray-700 sticky top-0 bg-white dark:bg-gray-800 z-10">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-gray-800 dark:text-white">
                    {editingCustomer ? 'Editar Cliente' : 'Novo Cliente'}
                  </h2>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">Preencha os dados do cliente</p>
                </div>
                <button onClick={() => setShowModal(false)} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition">
                  <svg className="w-5 h-5 text-gray-500 dark:text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              {/* Type Toggle */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Tipo de Cliente</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, type: 'person' })}
                    className={`p-4 rounded-xl border-2 transition-all flex items-center gap-3 ${
                      formData.type === 'person'
                        ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/30'
                        : 'border-gray-200 dark:border-gray-600 hover:border-gray-300'
                    }`}
                  >
                    <div className={`h-10 w-10 rounded-lg flex items-center justify-center ${
                      formData.type === 'person' ? 'bg-indigo-500 text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-500'
                    }`}>
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                    </div>
                    <div className="text-left">
                      <p className={`font-medium ${formData.type === 'person' ? 'text-indigo-700 dark:text-indigo-300' : 'text-gray-700 dark:text-gray-300'}`}>Pessoa Física</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">CPF</p>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, type: 'company' })}
                    className={`p-4 rounded-xl border-2 transition-all flex items-center gap-3 ${
                      formData.type === 'company'
                        ? 'border-orange-500 bg-orange-50 dark:bg-orange-900/30'
                        : 'border-gray-200 dark:border-gray-600 hover:border-gray-300'
                    }`}
                  >
                    <div className={`h-10 w-10 rounded-lg flex items-center justify-center ${
                      formData.type === 'company' ? 'bg-orange-500 text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-500'
                    }`}>
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                      </svg>
                    </div>
                    <div className="text-left">
                      <p className={`font-medium ${formData.type === 'company' ? 'text-orange-700 dark:text-orange-300' : 'text-gray-700 dark:text-gray-300'}`}>Pessoa Jurídica</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">CNPJ</p>
                    </div>
                  </button>
                </div>
              </div>

              {/* Basic Info */}
              <div>
                <h3 className="text-sm font-semibold text-gray-800 dark:text-white mb-3 flex items-center gap-2">
                  <svg className="w-4 h-4 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                  Dados Pessoais
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      {formData.type === 'company' ? 'Razão Social *' : 'Nome Completo *'}
                    </label>
                    <input type="text" value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className={inputClasses} placeholder={formData.type === 'company' ? 'Empresa LTDA' : 'Nome do cliente'} required />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email</label>
                    <input type="email" value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className={inputClasses} placeholder="email@exemplo.com" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Telefone</label>
                    <input type="text" value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className={inputClasses} placeholder="(00) 00000-0000" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      {formData.type === 'company' ? 'CNPJ' : 'CPF'}
                    </label>
                    <input type="text" value={formData.document}
                      onChange={(e) => setFormData({ ...formData, document: e.target.value.replace(/\D/g, '') })}
                      className={inputClasses} placeholder={formData.type === 'company' ? '00.000.000/0000-00' : '000.000.000-00'}
                      maxLength={formData.type === 'company' ? 14 : 11} />
                  </div>
                </div>
              </div>

              {/* Address */}
              <div>
                <h3 className="text-sm font-semibold text-gray-800 dark:text-white mb-3 flex items-center gap-2">
                  <svg className="w-4 h-4 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  Endereço
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">CEP</label>
                    <input type="text" value={formData.address.zipCode}
                      onChange={(e) => setFormData({ ...formData, address: { ...formData.address, zipCode: e.target.value } })}
                      className={inputClasses} placeholder="00000-000" maxLength={9} />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Rua</label>
                    <input type="text" value={formData.address.street}
                      onChange={(e) => setFormData({ ...formData, address: { ...formData.address, street: e.target.value } })}
                      className={inputClasses} placeholder="Rua, Avenida..." />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Número</label>
                    <input type="text" value={formData.address.number}
                      onChange={(e) => setFormData({ ...formData, address: { ...formData.address, number: e.target.value } })}
                      className={inputClasses} placeholder="Nº" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Complemento</label>
                    <input type="text" value={formData.address.complement}
                      onChange={(e) => setFormData({ ...formData, address: { ...formData.address, complement: e.target.value } })}
                      className={inputClasses} placeholder="Apto, Sala..." />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Bairro</label>
                    <input type="text" value={formData.address.neighborhood}
                      onChange={(e) => setFormData({ ...formData, address: { ...formData.address, neighborhood: e.target.value } })}
                      className={inputClasses} placeholder="Bairro" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Cidade</label>
                    <input type="text" value={formData.address.city}
                      onChange={(e) => setFormData({ ...formData, address: { ...formData.address, city: e.target.value } })}
                      className={inputClasses} placeholder="Cidade" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Estado</label>
                    <select value={formData.address.state}
                      onChange={(e) => setFormData({ ...formData, address: { ...formData.address, state: e.target.value } })}
                      className={inputClasses}>
                      <option value="">UF</option>
                      {['AC','AL','AP','AM','BA','CE','DF','ES','GO','MA','MT','MS','MG','PA','PB','PR','PE','PI','RJ','RN','RS','RO','RR','SC','SP','SE','TO'].map(uf => (
                        <option key={uf} value={uf}>{uf}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Tags */}
              <div>
                <h3 className="text-sm font-semibold text-gray-800 dark:text-white mb-3 flex items-center gap-2">
                  <svg className="w-4 h-4 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                  </svg>
                  Tags
                </h3>
                <div className="flex gap-2 mb-2">
                  <input type="text" value={formData.newTag}
                    onChange={(e) => setFormData({ ...formData, newTag: e.target.value })}
                    onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAddTag(); } }}
                    className={`flex-1 ${inputClasses}`} placeholder="Adicionar tag..." />
                  <button type="button" onClick={handleAddTag}
                    className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition text-sm">
                    Adicionar
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {formData.tags.map(tag => (
                    <span key={tag} className="inline-flex items-center gap-1 text-sm bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 px-3 py-1 rounded-full">
                      {tag}
                      <button type="button" onClick={() => handleRemoveTag(tag)} className="hover:text-red-500 transition">
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </span>
                  ))}
                  {formData.tags.length === 0 && (
                    <p className="text-xs text-gray-400 dark:text-gray-500">Nenhuma tag adicionada. Ex: VIP, Atacado, Revendedor</p>
                  )}
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Observações</label>
                <textarea value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  rows={3} className={inputClasses} placeholder="Anotações sobre o cliente..." />
              </div>

              {/* Buttons */}
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)}
                  className="flex-1 px-4 py-2.5 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition">
                  Cancelar
                </button>
                <button type="submit"
                  className="flex-1 px-4 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition font-medium">
                  {editingCustomer ? 'Salvar Alterações' : 'Cadastrar Cliente'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {showDetailModal && selectedCustomer && (() => {
        const custSalesDetail = getCustomerSales(selectedCustomer);
        const enriched = enrichedCustomers.find(c => c.id === selectedCustomer.id) || selectedCustomer;
        return (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <div className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
              {/* Header */}
              <div className={`p-6 rounded-t-2xl bg-gradient-to-r ${
                selectedCustomer.type === 'company' ? 'from-orange-500 to-amber-600' : 'from-indigo-500 to-purple-600'
              }`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="h-16 w-16 bg-white/20 rounded-xl flex items-center justify-center text-white text-2xl font-bold">
                      {selectedCustomer.type === 'company' ? (
                        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                        </svg>
                      ) : selectedCustomer.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-white">{selectedCustomer.name}</h2>
                      <p className="text-white/80 text-sm">
                        {selectedCustomer.type === 'company' ? 'Pessoa Jurídica' : 'Pessoa Física'}
                        {selectedCustomer.document && ` • ${formatDocument(selectedCustomer.document, selectedCustomer.type)}`}
                      </p>
                    </div>
                  </div>
                  <button onClick={() => setShowDetailModal(false)} className="p-2 bg-white/20 hover:bg-white/30 rounded-lg transition">
                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
                <div className="mt-4 grid grid-cols-3 gap-3">
                  <div className="bg-white/20 rounded-xl px-4 py-2 text-center">
                    <p className="text-white/80 text-xs">Compras</p>
                    <p className="text-white text-xl font-bold">{enriched.totalPurchases}</p>
                  </div>
                  <div className="bg-white/20 rounded-xl px-4 py-2 text-center">
                    <p className="text-white/80 text-xs">Total Gasto</p>
                    <p className="text-white text-xl font-bold">{formatCurrency(enriched.totalSpent)}</p>
                  </div>
                  <div className="bg-white/20 rounded-xl px-4 py-2 text-center">
                    <p className="text-white/80 text-xs">Cliente desde</p>
                    <p className="text-white text-sm font-bold">{formatDate(selectedCustomer.createdAt)}</p>
                  </div>
                </div>
              </div>

              <div className="p-6 space-y-6">
                {/* Contact Info */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-gray-50 dark:bg-gray-700/50 rounded-xl p-4">
                    <h4 className="text-sm font-semibold text-gray-800 dark:text-white mb-3">Contato</h4>
                    <div className="space-y-2 text-sm">
                      {selectedCustomer.email && (
                        <div className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
                          <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                          </svg>
                          {selectedCustomer.email}
                        </div>
                      )}
                      {selectedCustomer.phone && (
                        <div className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
                          <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                          </svg>
                          {selectedCustomer.phone}
                        </div>
                      )}
                      {!selectedCustomer.email && !selectedCustomer.phone && (
                        <p className="text-gray-400 dark:text-gray-500">Nenhum contato cadastrado</p>
                      )}
                    </div>
                  </div>
                  <div className="bg-gray-50 dark:bg-gray-700/50 rounded-xl p-4">
                    <h4 className="text-sm font-semibold text-gray-800 dark:text-white mb-3">Endereço</h4>
                    {selectedCustomer.address.street ? (
                      <div className="text-sm text-gray-600 dark:text-gray-300 space-y-1">
                        <p>{selectedCustomer.address.street}, {selectedCustomer.address.number} {selectedCustomer.address.complement}</p>
                        <p>{selectedCustomer.address.neighborhood}</p>
                        <p>{selectedCustomer.address.city} {selectedCustomer.address.state && `- ${selectedCustomer.address.state}`}</p>
                        {selectedCustomer.address.zipCode && <p className="text-gray-400">CEP: {selectedCustomer.address.zipCode}</p>}
                      </div>
                    ) : (
                      <p className="text-sm text-gray-400 dark:text-gray-500">Nenhum endereço cadastrado</p>
                    )}
                  </div>
                </div>

                {/* Tags */}
                {selectedCustomer.tags.length > 0 && (
                  <div>
                    <h4 className="text-sm font-semibold text-gray-800 dark:text-white mb-2">Tags</h4>
                    <div className="flex flex-wrap gap-2">
                      {selectedCustomer.tags.map(tag => (
                        <span key={tag} className="text-sm bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 px-3 py-1 rounded-full">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Notes */}
                {selectedCustomer.notes && (
                  <div>
                    <h4 className="text-sm font-semibold text-gray-800 dark:text-white mb-2">Observações</h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400 bg-yellow-50 dark:bg-yellow-900/20 p-4 rounded-xl">{selectedCustomer.notes}</p>
                  </div>
                )}

                {/* Sales History */}
                <div>
                  <h4 className="text-sm font-semibold text-gray-800 dark:text-white mb-3">Histórico de Compras</h4>
                  {custSalesDetail.length === 0 ? (
                    <div className="bg-gray-50 dark:bg-gray-700/50 rounded-xl p-6 text-center">
                      <p className="text-gray-500 dark:text-gray-400">Nenhuma compra registrada</p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {custSalesDetail.slice(0, 10).map(sale => (
                        <div key={sale.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className={`w-2 h-2 rounded-full ${
                                sale.status === 'completed' ? 'bg-green-500' :
                                sale.status === 'pending' ? 'bg-yellow-500' : 'bg-red-500'
                              }`} />
                              <p className="text-sm font-medium text-gray-800 dark:text-white">
                                {sale.products.map(p => p.productName).join(', ')}
                              </p>
                            </div>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{formatDateFull(sale.createdAt)}</p>
                          </div>
                          <p className="font-bold text-green-600 dark:text-green-400">{formatCurrency(sale.total)}</p>
                        </div>
                      ))}
                      {custSalesDetail.length > 10 && (
                        <p className="text-xs text-gray-500 dark:text-gray-400 text-center pt-2">
                          + {custSalesDetail.length - 10} vendas anteriores
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
