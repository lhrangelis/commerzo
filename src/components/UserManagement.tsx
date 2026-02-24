import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { User, UserRole, Permission, ModulePermissions } from '../types';
import { Shield, Plus, Edit2, Trash2, X, Search } from 'lucide-react';

export function UserManagement() {
  const { users, roles, logs, addUser, updateUser, deleteUser, addRole, updateRole, deleteRole, hasPermission } = useAuth();
  const [activeTab, setActiveTab] = useState<'users' | 'roles' | 'logs'>('users');
  const [showUserModal, setShowUserModal] = useState(false);
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [editingRole, setEditingRole] = useState<UserRole | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  // User Form State
  const [userFormData, setUserFormData] = useState({ name: '', email: '', password: '', roleId: '2', phone: '' });
  // Role Form State
  const [roleFormData, setRoleFormData] = useState<{name: string, permissions: ModulePermissions}>({
    name: '',
    permissions: {
      dashboard: ['read'], products: ['read'], stock: ['read'], sales: ['read'],
      budgets: ['read'], customers: ['read'], promotions: ['read'], payments: ['read'],
      platforms: ['read'], analytics: ['read'], users: ['read'], audit: ['read']
    }
  });

  const modules: (keyof ModulePermissions)[] = [
    'dashboard', 'products', 'stock', 'sales', 'budgets', 'customers', 
    'promotions', 'payments', 'platforms', 'analytics', 'users', 'audit'
  ];

  const handleUserSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingUser) updateUser(editingUser.id, userFormData);
    else addUser(userFormData);
    setShowUserModal(false);
    setEditingUser(null);
    setUserFormData({ name: '', email: '', password: '', roleId: '2', phone: '' });
  };

  const handleRoleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingRole) updateRole(editingRole.id, roleFormData);
    else addRole(roleFormData);
    setShowRoleModal(false);
    setEditingRole(null);
  };

  const togglePermission = (module: keyof ModulePermissions, perm: Permission) => {
    setRoleFormData(prev => {
      const current = prev.permissions[module] || [];
      const updated = current.includes(perm) ? current.filter(p => p !== perm) : [...current, perm];
      return { ...prev, permissions: { ...prev.permissions, [module]: updated } };
    });
  };

  const formatDateTime = (date: string) => new Date(date).toLocaleString('pt-BR');

  if (!hasPermission('users', 'read')) {
    return <div className="p-12 text-center text-red-500">Acesso negado. Você não tem permissão para gerenciar usuários.</div>;
  }

  return (
    <div className="p-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Gerenciamento do Sistema</h1>
          <p className="text-gray-500 dark:text-gray-400">Usuários, perfis de acesso e logs de atividade</p>
        </div>
        <div className="flex bg-gray-100 dark:bg-gray-800 p-1 rounded-xl">
          <button onClick={() => setActiveTab('users')} className={`px-4 py-2 rounded-lg text-sm font-medium transition ${activeTab === 'users' ? 'bg-white dark:bg-gray-700 text-indigo-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>Usuários</button>
          <button onClick={() => setActiveTab('roles')} className={`px-4 py-2 rounded-lg text-sm font-medium transition ${activeTab === 'roles' ? 'bg-white dark:bg-gray-700 text-indigo-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>Perfis</button>
          <button onClick={() => setActiveTab('logs')} className={`px-4 py-2 rounded-lg text-sm font-medium transition ${activeTab === 'logs' ? 'bg-white dark:bg-gray-700 text-indigo-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>Logs</button>
        </div>
      </div>

      {activeTab === 'users' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <div className="relative w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input type="text" placeholder="Buscar usuário..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="w-full pl-9 pr-4 py-2 border dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-sm" />
            </div>
            <button onClick={() => { setEditingUser(null); setUserFormData({ name: '', email: '', password: '', roleId: '2', phone: '' }); setShowUserModal(true); }} className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-indigo-700 transition">
              <Plus className="w-4 h-4" /> Novo Usuário
            </button>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl border dark:border-gray-700 overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 dark:bg-gray-900/50">
                <tr className="text-left">
                  <th className="px-6 py-3 font-medium text-gray-500 uppercase">Usuário</th>
                  <th className="px-6 py-3 font-medium text-gray-500 uppercase">Perfil</th>
                  <th className="px-6 py-3 font-medium text-gray-500 uppercase">Criado em</th>
                  <th className="px-6 py-3 font-medium text-gray-500 uppercase text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y dark:divide-gray-700">
                {users.filter(u => u.name.toLowerCase().includes(searchTerm.toLowerCase())).map(u => (
                  <tr key={u.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/30">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-full bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center text-indigo-600 font-bold">{u.name[0].toUpperCase()}</div>
                        <div>
                          <p className="font-medium text-gray-800 dark:text-white">{u.name}</p>
                          <p className="text-xs text-gray-500">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-2 py-1 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-full text-xs font-medium">
                        {roles.find(r => r.id === u.roleId)?.name || 'N/A'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-gray-500">{formatDateTime(u.createdAt)}</td>
                    <td className="px-6 py-4 text-right flex justify-end gap-2">
                      <button onClick={() => { setEditingUser(u); setUserFormData({ name: u.name, email: u.email, password: u.password, roleId: u.roleId, phone: u.phone || '' }); setShowUserModal(true); }} className="p-1.5 text-gray-400 hover:text-indigo-600 transition"><Edit2 className="w-4 h-4" /></button>
                      <button onClick={() => { if (confirm('Excluir usuário?')) deleteUser(u.id); }} className="p-1.5 text-gray-400 hover:text-red-600 transition"><Trash2 className="w-4 h-4" /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'roles' && (
        <div className="space-y-6">
          <div className="flex justify-end">
            <button onClick={() => { setEditingRole(null); setRoleFormData({ name: '', permissions: defaultPermissions }); setShowRoleModal(true); }} className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-indigo-700 transition">
              <Plus className="w-4 h-4" /> Novo Perfil
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {roles.map(r => (
              <div key={r.id} className="bg-white dark:bg-gray-800 p-6 rounded-xl border dark:border-gray-700 shadow-sm">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 bg-purple-100 dark:bg-purple-900/30 rounded-lg flex items-center justify-center text-purple-600"><Shield className="w-6 h-6" /></div>
                    <h3 className="font-bold text-gray-800 dark:text-white text-lg">{r.name}</h3>
                  </div>
                  <div className="flex gap-1">
                    <button onClick={() => { setEditingRole(r); setRoleFormData({ name: r.name, permissions: r.permissions }); setShowRoleModal(true); }} className="p-1.5 text-gray-400 hover:text-indigo-600 transition"><Edit2 className="w-4 h-4" /></button>
                    {r.id !== '1' && <button onClick={() => { if (confirm('Excluir perfil?')) deleteRole(r.id); }} className="p-1.5 text-gray-400 hover:text-red-600 transition"><Trash2 className="w-4 h-4" /></button>}
                  </div>
                </div>
                <div className="space-y-2">
                  <p className="text-xs text-gray-500 uppercase font-bold">Resumo de Permissões:</p>
                  <div className="flex flex-wrap gap-1">
                    {Object.entries(r.permissions).filter(([_, perms]) => perms.length > 0).slice(0, 6).map(([mod]) => (
                      <span key={mod} className="px-2 py-0.5 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded text-[10px] uppercase font-medium">{mod}</span>
                    ))}
                    {Object.entries(r.permissions).filter(([_, perms]) => perms.length > 0).length > 6 && <span className="text-[10px] text-gray-400">...</span>}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'logs' && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-gray-800 rounded-xl border dark:border-gray-700 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-gray-50 dark:bg-gray-900/50">
                  <tr>
                    <th className="px-6 py-3 font-medium text-gray-500 uppercase">Data/Hora</th>
                    <th className="px-6 py-3 font-medium text-gray-500 uppercase">Usuário</th>
                    <th className="px-6 py-3 font-medium text-gray-500 uppercase">Ação</th>
                    <th className="px-6 py-3 font-medium text-gray-500 uppercase">Módulo</th>
                    <th className="px-6 py-3 font-medium text-gray-500 uppercase">Alvo</th>
                    <th className="px-6 py-3 font-medium text-gray-500 uppercase">Detalhes</th>
                  </tr>
                </thead>
                <tbody className="divide-y dark:divide-gray-700">
                  {logs.map(log => (
                    <tr key={log.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/30">
                      <td className="px-6 py-4 text-gray-500 whitespace-nowrap">{formatDateTime(log.createdAt)}</td>
                      <td className="px-6 py-4 font-medium text-gray-800 dark:text-white">{log.userName}</td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-0.5 rounded text-xs font-bold ${log.action === 'Excluiu' ? 'bg-red-50 text-red-600' : log.action === 'Criou' ? 'bg-green-50 text-green-600' : 'bg-blue-50 text-blue-600'}`}>{log.action}</span>
                      </td>
                      <td className="px-6 py-4 text-gray-500 capitalize">{log.module}</td>
                      <td className="px-6 py-4 text-gray-800 dark:text-gray-200">{log.targetName}</td>
                      <td className="px-6 py-4 text-gray-500 text-xs truncate max-w-xs">{log.details}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* User Modal */}
      {showUserModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-800 w-full max-w-md rounded-2xl overflow-hidden shadow-2xl">
            <div className="p-6 border-b dark:border-gray-700 flex justify-between items-center">
              <h2 className="text-xl font-bold dark:text-white">{editingUser ? 'Editar Usuário' : 'Novo Usuário'}</h2>
              <button onClick={() => setShowUserModal(false)}><X className="w-6 h-6 text-gray-400" /></button>
            </div>
            <form onSubmit={handleUserSubmit} className="p-6 space-y-4">
              <div><label className="block text-sm font-medium mb-1 dark:text-gray-300">Nome</label><input type="text" value={userFormData.name} onChange={e => setUserFormData({...userFormData, name: e.target.value})} className="w-full p-2 border dark:border-gray-700 rounded-lg dark:bg-gray-900" required /></div>
              <div><label className="block text-sm font-medium mb-1 dark:text-gray-300">Email</label><input type="email" value={userFormData.email} onChange={e => setUserFormData({...userFormData, email: e.target.value})} className="w-full p-2 border dark:border-gray-700 rounded-lg dark:bg-gray-900" required /></div>
              {!editingUser && (<div><label className="block text-sm font-medium mb-1 dark:text-gray-300">Senha</label><input type="password" value={userFormData.password} onChange={e => setUserFormData({...userFormData, password: e.target.value})} className="w-full p-2 border dark:border-gray-700 rounded-lg dark:bg-gray-900" required /></div>)}
              <div><label className="block text-sm font-medium mb-1 dark:text-gray-300">Perfil de Acesso</label><select value={userFormData.roleId} onChange={e => setUserFormData({...userFormData, roleId: e.target.value})} className="w-full p-2 border dark:border-gray-700 rounded-lg dark:bg-gray-900">{roles.map(r => (<option key={r.id} value={r.id}>{r.name}</option>))}</select></div>
              <div><label className="block text-sm font-medium mb-1 dark:text-gray-300">Telefone</label><input type="text" value={userFormData.phone} onChange={e => setUserFormData({...userFormData, phone: e.target.value})} className="w-full p-2 border dark:border-gray-700 rounded-lg dark:bg-gray-900" /></div>
              <button type="submit" className="w-full bg-indigo-600 text-white py-2 rounded-lg font-bold hover:bg-indigo-700 transition mt-4">{editingUser ? 'Salvar Alterações' : 'Criar Usuário'}</button>
            </form>
          </div>
        </div>
      )}

      {/* Role Modal */}
      {showRoleModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-800 w-full max-w-4xl rounded-2xl overflow-hidden shadow-2xl max-h-[90vh] flex flex-col">
            <div className="p-6 border-b dark:border-gray-700 flex justify-between items-center">
              <h2 className="text-xl font-bold dark:text-white">{editingRole ? 'Editar Perfil' : 'Novo Perfil'}</h2>
              <button onClick={() => setShowRoleModal(false)}><X className="w-6 h-6 text-gray-400" /></button>
            </div>
            <div className="p-6 overflow-y-auto">
              <div className="mb-6">
                <label className="block text-sm font-medium mb-1 dark:text-gray-300">Nome do Perfil</label>
                <input type="text" value={roleFormData.name} onChange={e => setRoleFormData({...roleFormData, name: e.target.value})} className="w-full p-2 border dark:border-gray-700 rounded-lg dark:bg-gray-900" placeholder="Ex: Financeiro" required />
              </div>
              <div className="space-y-4">
                <h3 className="font-bold text-gray-800 dark:text-white border-b dark:border-gray-700 pb-2">Controle de Permissões</h3>
                <div className="grid grid-cols-1 gap-4">
                  {modules.map(mod => (
                    <div key={mod} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 border dark:border-gray-700 rounded-xl">
                      <div className="mb-2 sm:mb-0">
                        <span className="font-bold text-gray-700 dark:text-gray-200 capitalize">{mod}</span>
                        <p className="text-xs text-gray-500">Acesso às funcionalidades de {mod}</p>
                      </div>
                      <div className="flex gap-2">
                        {(['read', 'write', 'delete', 'admin'] as Permission[]).map(p => {
                          const isActive = roleFormData.permissions[mod]?.includes(p);
                          return (
                            <button key={p} onClick={() => togglePermission(mod, p)} className={`px-3 py-1 rounded-lg text-xs font-bold transition ${isActive ? 'bg-indigo-600 text-white shadow-md' : 'bg-gray-100 dark:bg-gray-700 text-gray-400'}`}>
                              {p === 'read' ? 'Ver' : p === 'write' ? 'Criar/Editar' : p === 'delete' ? 'Excluir' : 'Tudo'}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="p-6 border-t dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50">
              <button onClick={handleRoleSubmit} className="w-full bg-indigo-600 text-white py-3 rounded-lg font-bold hover:bg-indigo-700 transition">Salvar Perfil de Acesso</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const defaultPermissions: ModulePermissions = {
  dashboard: ['read'], products: ['read'], stock: ['read'], sales: ['read'],
  budgets: ['read'], customers: ['read'], promotions: ['read'], payments: ['read'],
  platforms: ['read'], analytics: ['read'], users: ['read'], audit: ['read']
};