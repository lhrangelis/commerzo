import { useState } from 'react';
import { useStore } from '../contexts/StoreContext';
import { PaymentMethod } from '../types';

export function Payments() {
  const { paymentMethods, addPaymentMethod, togglePaymentMethod, deletePaymentMethod } = useStore();
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ name: '', type: 'other' as PaymentMethod['type'], fee: '' });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addPaymentMethod({ name: formData.name, type: formData.type, fee: parseFloat(formData.fee) || 0, enabled: true });
    setFormData({ name: '', type: 'other', fee: '' });
    setShowModal(false);
  };

  const getTypeIcon = (type: string) => {
    const icons: Record<string, string> = {
      credit: 'M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z',
      debit: 'M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z',
      boleto: 'M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z',
      cash: 'M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z',
    };
    const path = icons[type] || 'M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z';
    return (<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={path} /></svg>);
  };

  const getTypeLabel = (type: string) => { const labels: Record<string, string> = { credit: 'Cartão de Crédito', debit: 'Cartão de Débito', pix: 'PIX', boleto: 'Boleto', cash: 'Dinheiro' }; return labels[type] || 'Outro'; };
  const getTypeColor = (type: string) => { const colors: Record<string, string> = { credit: 'from-blue-500 to-indigo-600', debit: 'from-green-500 to-emerald-600', pix: 'from-teal-500 to-cyan-600', boleto: 'from-orange-500 to-amber-600', cash: 'from-yellow-500 to-lime-600' }; return colors[type] || 'from-purple-500 to-pink-600'; };

  const inputClasses = "w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white";

  return (
    <div className="p-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Formas de Pagamento</h1>
          <p className="text-gray-500 dark:text-gray-400">Configure os métodos de pagamento aceitos</p>
        </div>
        <button onClick={() => setShowModal(true)} className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
          Nova Forma de Pagamento
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {[{ label: 'Métodos Ativos', value: paymentMethods.filter(m => m.enabled).length, color: 'green' }, { label: 'Métodos Inativos', value: paymentMethods.filter(m => !m.enabled).length, color: 'gray' }, { label: 'Total de Métodos', value: paymentMethods.length, color: 'indigo' }].map(stat => (
          <div key={stat.label} className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 transition-colors">
            <div className="flex items-center gap-4">
              <div className={`h-12 w-12 bg-${stat.color}-100 dark:bg-${stat.color}-900/30 rounded-lg flex items-center justify-center text-${stat.color}-600 dark:text-${stat.color}-400`}>
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-800 dark:text-white">{stat.value}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">{stat.label}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {paymentMethods.map((method) => (
          <div key={method.id} className={`bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden transition-colors ${!method.enabled ? 'opacity-60' : ''}`}>
            <div className={`h-2 bg-gradient-to-r ${getTypeColor(method.type)}`} />
            <div className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className={`h-12 w-12 rounded-lg bg-gradient-to-r ${getTypeColor(method.type)} flex items-center justify-center text-white`}>
                  {method.type === 'pix' ? (<svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor"><path d="M15.45 16.52l-3.01-3.01c-.11-.11-.24-.13-.31-.13s-.2.02-.31.13l-3.01 3.01c-.97.97-2.54.97-3.51 0-.97-.97-.97-2.54 0-3.51l3.01-3.01c.09-.09.13-.2.13-.31s-.04-.22-.13-.31L5.3 6.37c-.97-.97-.97-2.54 0-3.51.97-.97 2.54-.97 3.51 0l3.01 3.01c.17.17.44.17.61 0l3.01-3.01c.97-.97 2.54-.97 3.51 0 .97.97.97 2.54 0 3.51l-3.01 3.01c-.09.09-.13.2-.13.31s.04.22.13.31l3.01 3.01c.97.97.97 2.54 0 3.51-.97.97-2.54.97-3.51 0z"/></svg>) : getTypeIcon(method.type)}
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" checked={method.enabled} onChange={() => togglePaymentMethod(method.id)} className="sr-only peer" />
                  <div className="w-11 h-6 bg-gray-200 dark:bg-gray-600 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 dark:peer-focus:ring-indigo-800 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                </label>
              </div>
              <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-1">{method.name}</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">{getTypeLabel(method.type)}</p>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-500 dark:text-gray-400">Taxa:</span>
                  <span className={`text-sm font-medium ${method.fee > 0 ? 'text-orange-600 dark:text-orange-400' : 'text-green-600 dark:text-green-400'}`}>
                    {method.fee > 0 ? `${method.fee}%` : 'Sem taxa'}
                  </span>
                </div>
                <button onClick={() => { if (confirm('Deseja excluir esta forma de pagamento?')) deletePaymentMethod(method.id); }} className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-md">
            <div className="p-6 border-b border-gray-100 dark:border-gray-700">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-gray-800 dark:text-white">Nova Forma de Pagamento</h2>
                <button onClick={() => setShowModal(false)} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition">
                  <svg className="w-5 h-5 text-gray-500 dark:text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
              </div>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Nome</label><input type="text" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className={inputClasses} placeholder="Ex: Cartão Nubank" required /></div>
              <div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Tipo</label><select value={formData.type} onChange={(e) => setFormData({ ...formData, type: e.target.value as PaymentMethod['type'] })} className={inputClasses}><option value="credit">Cartão de Crédito</option><option value="debit">Cartão de Débito</option><option value="pix">PIX</option><option value="boleto">Boleto</option><option value="cash">Dinheiro</option><option value="other">Outro</option></select></div>
              <div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Taxa (%)</label><input type="number" step="0.01" value={formData.fee} onChange={(e) => setFormData({ ...formData, fee: e.target.value })} className={inputClasses} placeholder="0.00" /></div>
              <div className="flex gap-3 pt-4">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition">Cancelar</button>
                <button type="submit" className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition">Adicionar</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
