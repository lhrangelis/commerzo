
import { useState } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { StoreProvider } from './contexts/StoreContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { LandingPage } from './components/LandingPage';
import { Login } from './components/Login';
import { Sidebar } from './components/Sidebar';
import { WhatsAppWidget } from './components/WhatsAppWidget';
import { Dashboard } from './components/Dashboard';
import { Products } from './components/Products';
import { StockMaintenance } from './components/StockMaintenance';
import { Sales } from './components/Sales';
import { SalesHistory } from './components/SalesHistory';
import { Budgets } from './components/Budgets';
import { Payments } from './components/Payments';
import { Platforms } from './components/Platforms';
import { Analytics } from './components/Analytics';
import { Promotions } from './components/Promotions';
import { Customers } from './components/Customers';
import { ProfileSettings } from './components/ProfileSettings';
import { UserManagement } from './components/UserManagement';


function MainApp() {
  const { isAuthenticated, hasPermission } = useAuth();
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showLanding, setShowLanding] = useState(true);

  if (!isAuthenticated && showLanding) {
    return (
      <>
        <LandingPage onGetStarted={() => setShowLanding(false)} />
        <WhatsAppWidget />
      </>
    );
  }

  if (!isAuthenticated) {
    return (
      <>
        <Login onBackToHome={() => setShowLanding(true)} />
        <WhatsAppWidget />
      </>
    );
  }

  const renderPage = () => {
    // Permission check for pages
    const checkPermission = (page: string) => {
      if (page === 'dashboard') return true;
      if (page === 'profile') return true;
      if (page === 'users' && !hasPermission('users', 'read')) return false;
      // You can add more specific checks here
      return true;
    };

    if (!checkPermission(currentPage)) {
      return (
        <div className="flex flex-col items-center justify-center h-full text-center">
          <div className="bg-red-50 dark:bg-red-900/20 p-8 rounded-2xl border border-red-100 dark:border-red-800">
            <svg className="w-16 h-16 text-red-500 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
            <h2 className="text-xl font-bold text-gray-800 dark:text-white">Acesso Negado</h2>
            <p className="text-gray-500 dark:text-gray-400 mt-2">Você não tem permissão para acessar esta funcionalidade.</p>
            <button onClick={() => setCurrentPage('dashboard')} className="mt-6 px-6 py-2 bg-indigo-600 text-white rounded-xl font-medium">Voltar ao Painel</button>
          </div>
        </div>
      );
    }

    switch (currentPage) {
      case 'dashboard':
        return <Dashboard />;
      case 'products':
        return <Products />;
      case 'stock':
        return <StockMaintenance />;
      case 'sales':
        return <Sales />;
      case 'sales-history':
        return <SalesHistory />;
      case 'budgets':
        return <Budgets />;
      case 'promotions':
        return <Promotions />;
      case 'customers':
        return <Customers />;
      case 'payments':
        return <Payments />;
      case 'platforms':
        return <Platforms />;
      case 'analytics':
        return <Analytics />;
      case 'profile':
        return <ProfileSettings />;
      case 'users':
        return <UserManagement />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <StoreProvider>
      <div className="flex h-screen bg-gray-50 dark:bg-gray-900 overflow-hidden transition-colors duration-300">
        {/* Mobile sidebar overlay */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 bg-black/50 z-40 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Sidebar - Fixed */}
        <div
          className={`fixed lg:static inset-y-0 left-0 z-50 transform ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          } lg:translate-x-0 transition-transform duration-300 ease-in-out h-full`}
        >
          <Sidebar
            currentPage={currentPage}
            onPageChange={(page) => {
              setCurrentPage(page);
              setSidebarOpen(false);
            }}
          />
        </div>

        {/* Main Content - Scrollable */}
        <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
          {/* Mobile Header */}
          <header className="lg:hidden bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-4 py-3 flex items-center gap-4 flex-shrink-0 transition-colors duration-300">
            <button
              onClick={() => setSidebarOpen(true)}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
            >
              <svg className="w-6 h-6 text-gray-600 dark:text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <h1 className="text-lg font-semibold text-gray-800 dark:text-white">Minha Loja</h1>
          </header>

          {/* Page Content - Scrollable */}
          <main className="flex-1 overflow-y-auto p-4 lg:p-8 transition-colors duration-300">
            {renderPage()}
          </main>
        </div>
        <WhatsAppWidget />
      </div>
    </StoreProvider>
  );
}

export function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <MainApp />
      </AuthProvider>
    </ThemeProvider>
  );
}
