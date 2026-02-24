import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useStore } from '../contexts/StoreContext';

interface Notification {
  id: string;
  type: 'warning' | 'danger' | 'info';
  title: string;
  message: string;
  productId?: string;
  read: boolean;
  createdAt: string;
}

interface NotificationsProps {
  onNavigate?: (page: string) => void;
}

export function NotificationBell({ onNavigate }: NotificationsProps) {
  const { products } = useStore();
  const [open, setOpen] = useState(false);
  const [readIds, setReadIds] = useState<Set<string>>(new Set());
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const [panelPos, setPanelPos] = useState({ top: 0, left: 0 });

  const notifications: Notification[] = [];
  products.forEach((product) => {
    if (product.stock === 0) {
      notifications.push({ id: `out-${product.id}`, type: 'danger', title: 'Produto Esgotado!', message: `"${product.name}" está sem estoque.`, productId: product.id, read: readIds.has(`out-${product.id}`), createdAt: new Date().toISOString() });
    } else if (product.stock <= 5) {
      notifications.push({ id: `low-${product.id}`, type: 'warning', title: 'Estoque Baixo', message: `"${product.name}" tem apenas ${product.stock} unidade${product.stock === 1 ? '' : 's'}.`, productId: product.id, read: readIds.has(`low-${product.id}`), createdAt: new Date().toISOString() });
    }
  });

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleOpen = () => {
    if (!open && buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      setPanelPos({ top: rect.bottom + 8, left: rect.left });
    }
    setOpen((prev) => !prev);
  };

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      const target = e.target as Node;
      if (panelRef.current && !panelRef.current.contains(target) && buttonRef.current && !buttonRef.current.contains(target)) setOpen(false);
    }
    if (open) document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [open]);

  const markAllRead = () => setReadIds(new Set(notifications.map((n) => n.id)));
  const markRead = (id: string) => setReadIds((prev) => new Set([...prev, id]));

  const getIcon = (type: Notification['type']) => {
    if (type === 'danger') return (<div className="flex-shrink-0 h-9 w-9 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center"><svg className="w-5 h-5 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg></div>);
    if (type === 'warning') return (<div className="flex-shrink-0 h-9 w-9 rounded-full bg-yellow-100 dark:bg-yellow-900/30 flex items-center justify-center"><svg className="w-5 h-5 text-yellow-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" /></svg></div>);
    return (<div className="flex-shrink-0 h-9 w-9 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center"><svg className="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M12 2a10 10 0 110 20A10 10 0 0112 2z" /></svg></div>);
  };

  const panel = open ? (
    <div ref={panelRef} style={{ position: 'fixed', top: panelPos.top, left: panelPos.left, zIndex: 9999 }}
      className="w-80 bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-100 dark:border-gray-700 overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50">
        <div className="flex items-center gap-2">
          <svg className="w-5 h-5 text-indigo-600 dark:text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>
          <span className="font-semibold text-gray-800 dark:text-white text-sm">Notificações</span>
          {unreadCount > 0 && <span className="bg-red-500 text-white text-xs rounded-full px-1.5 py-0.5 font-bold">{unreadCount}</span>}
        </div>
        {unreadCount > 0 && <button onClick={markAllRead} className="text-xs text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 font-medium transition">Marcar todas como lidas</button>}
      </div>
      <div className="max-h-80 overflow-y-auto divide-y divide-gray-50 dark:divide-gray-700/50">
        {notifications.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 px-4 text-center">
            <div className="h-12 w-12 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mb-3"><svg className="w-6 h-6 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg></div>
            <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Tudo certo!</p>
            <p className="text-xs text-gray-400 mt-1">Nenhuma notificação no momento</p>
          </div>
        ) : (
          notifications.map((notification) => (
            <div key={notification.id} onClick={() => { markRead(notification.id); if (onNavigate) onNavigate('products'); setOpen(false); }}
              className={`flex gap-3 px-4 py-3 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/50 transition ${!notification.read ? 'bg-indigo-50/40 dark:bg-indigo-900/20' : ''}`}>
              {getIcon(notification.type)}
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <p className={`text-sm font-semibold truncate ${notification.type === 'danger' ? 'text-red-700 dark:text-red-400' : notification.type === 'warning' ? 'text-yellow-700 dark:text-yellow-400' : 'text-blue-700 dark:text-blue-400'}`}>{notification.title}</p>
                  {!notification.read && <span className="flex-shrink-0 h-2 w-2 rounded-full bg-indigo-500" />}
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 leading-relaxed">{notification.message}</p>
                <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">Clique para ver produtos</p>
              </div>
            </div>
          ))
        )}
      </div>
      {notifications.length > 0 && (
        <div className="px-4 py-3 border-t border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50">
          <button onClick={() => { if (onNavigate) onNavigate('products'); setOpen(false); }}
            className="w-full text-center text-sm text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 font-medium transition">
            Ver todos os produtos →
          </button>
        </div>
      )}
    </div>
  ) : null;

  return (
    <>
      <button ref={buttonRef} onClick={handleOpen} className="relative p-2 rounded-xl bg-white/10 hover:bg-white/20 transition text-white" title="Notificações">
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>
        {unreadCount > 0 && <span className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center rounded-full bg-red-500 text-white text-xs font-bold shadow-lg animate-pulse">{unreadCount > 9 ? '9+' : unreadCount}</span>}
      </button>
      {createPortal(panel, document.body)}
    </>
  );
}
