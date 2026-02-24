import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, UserRole, ActivityLog, ModulePermissions } from '../types';

interface AuthContextType {
  user: User | null;
  users: User[];
  roles: UserRole[];
  logs: ActivityLog[];
  login: (email: string, password: string) => boolean;
  logout: () => void;
  register: (name: string, email: string, password: string) => boolean;
  updateProfile: (updates: Partial<User>) => boolean;
  changePassword: (currentPassword: string, newPassword: string) => boolean;
  isAuthenticated: boolean;
  addUser: (userData: Omit<User, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateUser: (id: string, updates: Partial<User>) => void;
  deleteUser: (id: string) => void;
  addRole: (role: Omit<UserRole, 'id' | 'createdAt'>) => void;
  updateRole: (id: string, updates: Partial<UserRole>) => void;
  deleteRole: (id: string) => void;
  addLog: (log: Omit<ActivityLog, 'id' | 'userId' | 'userName' | 'createdAt'>) => void;
  hasPermission: (module: keyof ModulePermissions, permission: 'read' | 'write' | 'delete' | 'admin') => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const defaultPermissions: ModulePermissions = {
  dashboard: ['read'],
  products: ['read'],
  stock: ['read'],
  sales: ['read'],
  budgets: ['read'],
  customers: ['read'],
  promotions: ['read'],
  payments: ['read'],
  platforms: ['read'],
  analytics: ['read'],
  users: ['read'],
  audit: ['read']
};

const adminPermissions: ModulePermissions = {
  dashboard: ['read', 'write', 'delete', 'admin'],
  products: ['read', 'write', 'delete', 'admin'],
  stock: ['read', 'write', 'delete', 'admin'],
  sales: ['read', 'write', 'delete', 'admin'],
  budgets: ['read', 'write', 'delete', 'admin'],
  customers: ['read', 'write', 'delete', 'admin'],
  promotions: ['read', 'write', 'delete', 'admin'],
  payments: ['read', 'write', 'delete', 'admin'],
  platforms: ['read', 'write', 'delete', 'admin'],
  analytics: ['read', 'write', 'delete', 'admin'],
  users: ['read', 'write', 'delete', 'admin'],
  audit: ['read', 'write', 'delete', 'admin']
};

const defaultRoles: UserRole[] = [
  { id: '1', name: 'Administrador', permissions: adminPermissions, createdAt: new Date().toISOString() },
  { id: '2', name: 'Vendedor', permissions: { ...defaultPermissions, sales: ['read', 'write'], customers: ['read', 'write'], budgets: ['read', 'write'] }, createdAt: new Date().toISOString() },
  { id: '3', name: 'Estoquista', permissions: { ...defaultPermissions, stock: ['read', 'write'], products: ['read', 'write'] }, createdAt: new Date().toISOString() }
];

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [roles, setRoles] = useState<UserRole[]>([]);
  const [logs, setLogs] = useState<ActivityLog[]>([]);

  useEffect(() => {
    const savedUser = localStorage.getItem('currentUser');
    const savedUsers = localStorage.getItem('users');
    const savedRoles = localStorage.getItem('userRoles');
    const savedLogs = localStorage.getItem('activityLogs');

    if (savedRoles) {
      setRoles(JSON.parse(savedRoles));
    } else {
      setRoles(defaultRoles);
      localStorage.setItem('userRoles', JSON.stringify(defaultRoles));
    }

    if (savedUsers) {
      setUsers(JSON.parse(savedUsers));
    } else {
      const admin: User = {
        id: 'admin',
        name: 'Admin',
        email: 'admin@store.com',
        password: 'admin',
        roleId: '1',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      setUsers([admin]);
      localStorage.setItem('users', JSON.stringify([admin]));
    }

    if (savedUser) setUser(JSON.parse(savedUser));
    if (savedLogs) setLogs(JSON.parse(savedLogs));
  }, []);

  useEffect(() => { if (users.length) localStorage.setItem('users', JSON.stringify(users)); }, [users]);
  useEffect(() => { if (roles.length) localStorage.setItem('userRoles', JSON.stringify(roles)); }, [roles]);
  useEffect(() => { if (logs.length) localStorage.setItem('activityLogs', JSON.stringify(logs)); }, [logs]);

  const addLog = (logData: Omit<ActivityLog, 'id' | 'userId' | 'userName' | 'createdAt'>) => {
    if (!user) return;
    const newLog: ActivityLog = {
      ...logData,
      id: Date.now().toString(),
      userId: user.id,
      userName: user.name,
      createdAt: new Date().toISOString()
    };
    setLogs(prev => [newLog, ...prev].slice(0, 1000));
  };

  const login = (email: string, password: string): boolean => {
    const foundUser = users.find(u => u.email === email && u.password === password);
    if (foundUser) {
      setUser(foundUser);
      localStorage.setItem('currentUser', JSON.stringify(foundUser));
      addLog({ action: 'Login', module: 'dashboard', targetId: foundUser.id, targetName: foundUser.name, details: 'Usuário entrou no sistema' });
      return true;
    }
    return false;
  };

  const logout = () => {
    if (user) addLog({ action: 'Logout', module: 'dashboard', targetId: user.id, targetName: user.name, details: 'Usuário saiu do sistema' });
    setUser(null);
    localStorage.removeItem('currentUser');
  };

  const register = (name: string, email: string, password: string): boolean => {
    if (users.find(u => u.email === email)) return false;
    const newUser: User = {
      id: Date.now().toString(),
      name,
      email,
      password,
      roleId: '1',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    setUsers(prev => [...prev, newUser]);
    setUser(newUser);
    localStorage.setItem('currentUser', JSON.stringify(newUser));
    return true;
  };

  const hasPermission = (module: keyof ModulePermissions, permission: 'read' | 'write' | 'delete' | 'admin'): boolean => {
    if (!user) return false;
    const userRole = roles.find(r => r.id === user.roleId);
    if (!userRole) return false;
    const modulePerms = userRole.permissions[module] || [];
    return modulePerms.includes(permission) || modulePerms.includes('admin');
  };

  const updateProfile = (updates: Partial<User>): boolean => {
    if (!user) return false;
    const userIndex = users.findIndex(u => u.id === user.id);
    if (userIndex === -1) return false;
    if (updates.email && updates.email !== user.email && users.some(u => u.id !== user.id && u.email === updates.email)) return false;
    
    const updatedUser: User = { ...users[userIndex], ...updates, updatedAt: new Date().toISOString() };
    setUsers(prev => prev.map(u => u.id === user.id ? updatedUser : u));
    setUser(updatedUser);
    localStorage.setItem('currentUser', JSON.stringify(updatedUser));
    addLog({ action: 'Editou', module: 'users', targetId: user.id, targetName: user.name, details: 'Perfil pessoal atualizado' });
    return true;
  };

  const changePassword = (currentPassword: string, newPassword: string): boolean => {
    if (!user || user.password !== currentPassword) return false;
    const success = updateProfile({ password: newPassword });
    if (success) addLog({ action: 'Editou', module: 'users', targetId: user.id, targetName: user.name, details: 'Senha pessoal alterada' });
    return success;
  };

  const addUser = (userData: Omit<User, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newUser: User = { ...userData, id: Date.now().toString(), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
    setUsers(prev => [...prev, newUser]);
    addLog({ action: 'Criou', module: 'users', targetId: newUser.id, targetName: newUser.name, details: `Novo usuário ${newUser.email} cadastrado` });
  };

  const updateUser = (id: string, updates: Partial<User>) => {
    setUsers(prev => prev.map(u => u.id === id ? { ...u, ...updates, updatedAt: new Date().toISOString() } : u));
    const u = users.find(x => x.id === id);
    if (u) addLog({ action: 'Editou', module: 'users', targetId: id, targetName: u.name, details: 'Informações de usuário atualizadas por administrador' });
  };

  const deleteUser = (id: string) => {
    const u = users.find(x => x.id === id);
    setUsers(prev => prev.filter(u => u.id !== id));
    if (u) addLog({ action: 'Excluiu', module: 'users', targetId: id, targetName: u.name, details: `Usuário ${u.email} removido` });
  };

  const addRole = (role: Omit<UserRole, 'id' | 'createdAt'>) => {
    const newRole: UserRole = { ...role, id: Date.now().toString(), createdAt: new Date().toISOString() };
    setRoles(prev => [...prev, newRole]);
    addLog({ action: 'Criou', module: 'users', targetId: newRole.id, targetName: newRole.name, details: 'Novo perfil de acesso criado' });
  };

  const updateRole = (id: string, updates: Partial<UserRole>) => {
    setRoles(prev => prev.map(r => r.id === id ? { ...r, ...updates } : r));
    const r = roles.find(x => x.id === id);
    if (r) addLog({ action: 'Editou', module: 'users', targetId: id, targetName: r.name, details: 'Permissões do perfil atualizadas' });
  };

  const deleteRole = (id: string) => {
    const r = roles.find(x => x.id === id);
    setRoles(prev => prev.filter(r => r.id !== id));
    if (r) addLog({ action: 'Excluiu', module: 'users', targetId: id, targetName: r.name, details: 'Perfil de acesso removido' });
  };

  return (
    <AuthContext.Provider value={{ 
      user, users, roles, logs, login, logout, register, updateProfile, changePassword, isAuthenticated: !!user,
      addUser, updateUser, deleteUser, addRole, updateRole, deleteRole, addLog, hasPermission
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) throw new Error('useAuth must be used within an AuthProvider');
  return context;
}