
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


function MainApp() {
  const { isAuthenticated } = useAuth();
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
