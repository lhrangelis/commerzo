import { useState } from 'react';
import { useStore } from '../contexts/StoreContext';
import { Platform } from '../types';

export function Platforms() {
  const { platforms, sales, addPlatform, togglePlatform, deletePlatform } = useStore();
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ name: '', type: 'marketplace' as Platform['type'], commission: '' });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addPlatform({ name: formData.name, type: formData.type, commission: parseFloat(formData.commission) || 0, enabled: true });
    setFormData({ name: '', type: 'marketplace', commission: '' });
    setShowModal(false);
  };

  const getTypeIcon = (type: string) => {
    const icons: Record<string, string> = {
      marketplace: 'M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z',
      social: 'M17 8h2a2 2 0 012 2v6a2 2 0 01-2 2h-2v4l-4-4H9a1.994 1.994 0 01-1.414-.586m0 0L11 14h4a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2v4l.586-.586z',
      website: 'M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9',
      physical: 'M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4'
    };
    return (<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={icons[type] || icons.website} /></svg>);
  };

  const getTypeLabel = (type: string) => ({ marketplace: 'Marketplace', social: 'Rede Social', website: 'Site Próprio', physical: 'Loja Física' }[type] || 'Outro');
  const getTypeColor = (type: string) => ({ marketplace: 'from-orange-500 to-red-600', social: 'from-pink-500 to-rose-600', website: 'from-blue-500 to-indigo-600', physical: 'from-green-500 to-emerald-600' }[type] || 'from-purple-500 to-pink-600');

  const getPlatformStats = (platformId: string) => {
    const platformSales = sales.filter(s => s.platform === platformId);
    return { totalSales: platformSales.length, totalRevenue: platformSales.filter(s => s.status === 'completed').reduce((sum, s) => sum + s.total, 0) };
  };

  const formatCurrency = (value: number) => value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const inputClasses = "w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white";

  return (
    <div className="p-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Plataformas de Venda</h1>
          <p className="text-gray-500 dark:text-gray-400">Gerencie seus canais de venda</p>
        </div>
        <button onClick={() => setShowModal(true)} className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
          Nova Plataforma
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {platforms.map((platform) => {
          const stats = getPlatformStats(platform.id);
          return (
            <div key={platform.id} className={`bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden transition-colors ${!platform.enabled ? 'opacity-60' : ''}`}>
              <div className={`h-2 bg-gradient-to-r ${getTypeColor(platform.type)}`} />
              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className={`h-12 w-12 rounded-lg bg-gradient-to-r ${getTypeColor(platform.type)} flex items-center justify-center text-white`}>{getTypeIcon(platform.type)}</div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" checked={platform.enabled} onChange={() => togglePlatform(platform.id)} className="sr-only peer" />
                    <div className="w-11 h-6 bg-gray-200 dark:bg-gray-600 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 dark:peer-focus:ring-indigo-800 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                  </label>
                </div>
                <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-1">{platform.name}</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">{getTypeLabel(platform.type)}</p>
                <div className="grid grid-cols-2 gap-4 mb-4 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                  <div><p className="text-xs text-gray-500 dark:text-gray-400">Vendas</p><p className="text-lg font-semibold text-gray-800 dark:text-white">{stats.totalSales}</p></div>
                  <div><p className="text-xs text-gray-500 dark:text-gray-400">Receita</p><p className="text-lg font-semibold text-green-600 dark:text-green-400">{formatCurrency(stats.totalRevenue)}</p></div>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-500 dark:text-gray-400">Comissão:</span>
                    <span className={`text-sm font-medium ${platform.commission > 0 ? 'text-orange-600 dark:text-orange-400' : 'text-green-600 dark:text-green-400'}`}>
                      {platform.commission > 0 ? `${platform.commission}%` : 'Sem comissão'}
                    </span>
                  </div>
                  <button onClick={() => { if (confirm('Deseja excluir esta plataforma?')) deletePlatform(platform.id); }} className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-md">
            <div className="p-6 border-b border-gray-100 dark:border-gray-700">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-gray-800 dark:text-white">Nova Plataforma</h2>
                <button onClick={() => setShowModal(false)} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition">
                  <svg className="w-5 h-5 text-gray-500 dark:text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
              </div>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Nome da Plataforma</label><input type="text" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className={inputClasses} placeholder="Ex: Amazon" required /></div>
              <div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Tipo</label><select value={formData.type} onChange={(e) => setFormData({ ...formData, type: e.target.value as Platform['type'] })} className={inputClasses}><option value="marketplace">Marketplace</option><option value="social">Rede Social</option><option value="website">Site Próprio</option><option value="physical">Loja Física</option></select></div>
              <div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Comissão (%)</label><input type="number" step="0.01" value={formData.commission} onChange={(e) => setFormData({ ...formData, commission: e.target.value })} className={inputClasses} placeholder="0.00" /></div>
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
