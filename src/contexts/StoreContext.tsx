import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Product, Sale, PaymentMethod, Platform, Budget, StockMovement, Promotion, Customer } from '../types';

interface StoreContextType {
  products: Product[];
  sales: Sale[];
  paymentMethods: PaymentMethod[];
  platforms: Platform[];
  budgets: Budget[];
  stockMovements: StockMovement[];
  promotions: Promotion[];
  customers: Customer[];
  addProduct: (product: Omit<Product, 'id' | 'createdAt'>) => void;
  updateProduct: (id: string, product: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  addSale: (sale: Omit<Sale, 'id' | 'createdAt'>) => void;
  updateSaleStatus: (id: string, status: Sale['status']) => void;
  addPaymentMethod: (method: Omit<PaymentMethod, 'id'>) => void;
  togglePaymentMethod: (id: string) => void;
  deletePaymentMethod: (id: string) => void;
  addPlatform: (platform: Omit<Platform, 'id'>) => void;
  togglePlatform: (id: string) => void;
  deletePlatform: (id: string) => void;
  addBudget: (budget: Omit<Budget, 'id' | 'number' | 'createdAt'>) => void;
  updateBudget: (id: string, budget: Partial<Budget>) => void;
  updateBudgetStatus: (id: string, status: Budget['status']) => void;
  deleteBudget: (id: string) => void;
  convertBudgetToSale: (budgetId: string, paymentMethod: string, platform: string) => void;
  addStockMovement: (movement: Omit<StockMovement, 'id' | 'createdAt'>) => void;
  getStockMovements: () => StockMovement[];
  addPromotion: (promotion: Omit<Promotion, 'id' | 'createdAt' | 'usageCount'>) => void;
  updatePromotion: (id: string, promotion: Partial<Promotion>) => void;
  deletePromotion: (id: string) => void;
  togglePromotion: (id: string) => void;
  getActivePromotions: () => Promotion[];
  calculatePromotionDiscount: (promotionId: string, products: { productId: string; quantity: number; price: number }[]) => number;
  addCustomer: (customer: Omit<Customer, 'id' | 'createdAt' | 'updatedAt' | 'totalPurchases' | 'totalSpent'>) => void;
  updateCustomer: (id: string, customer: Partial<Customer>) => void;
  deleteCustomer: (id: string) => void;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

const defaultPaymentMethods: PaymentMethod[] = [
  { id: '1', name: 'PIX', type: 'pix', enabled: true, fee: 0 },
  { id: '2', name: 'Cartão de Crédito', type: 'credit', enabled: true, fee: 2.5 },
  { id: '3', name: 'Cartão de Débito', type: 'debit', enabled: true, fee: 1.5 },
  { id: '4', name: 'Boleto', type: 'boleto', enabled: true, fee: 1.0 },
  { id: '5', name: 'Dinheiro', type: 'cash', enabled: true, fee: 0 },
];

const defaultPlatforms: Platform[] = [
  { id: '1', name: 'Mercado Livre', type: 'marketplace', enabled: true, commission: 11 },
  { id: '2', name: 'Shopee', type: 'marketplace', enabled: true, commission: 12 },
  { id: '3', name: 'Instagram', type: 'social', enabled: true, commission: 0 },
  { id: '4', name: 'WhatsApp', type: 'social', enabled: true, commission: 0 },
  { id: '5', name: 'Loja Física', type: 'physical', enabled: true, commission: 0 },
  { id: '6', name: 'Site Próprio', type: 'website', enabled: true, commission: 0 },
];

export function StoreProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [platforms, setPlatforms] = useState<Platform[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [stockMovements, setStockMovements] = useState<StockMovement[]>([]);
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);

  useEffect(() => {
    const savedProducts = localStorage.getItem('products');
    const savedSales = localStorage.getItem('sales');
    const savedPayments = localStorage.getItem('paymentMethods');
    const savedPlatforms = localStorage.getItem('platforms');
    const savedBudgets = localStorage.getItem('budgets');

    setProducts(savedProducts ? JSON.parse(savedProducts) : []);
    setSales(savedSales ? JSON.parse(savedSales) : []);
    setPaymentMethods(savedPayments ? JSON.parse(savedPayments) : defaultPaymentMethods);
    setPlatforms(savedPlatforms ? JSON.parse(savedPlatforms) : defaultPlatforms);
    setBudgets(savedBudgets ? JSON.parse(savedBudgets) : []);
  }, []);

  useEffect(() => {
    localStorage.setItem('products', JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem('sales', JSON.stringify(sales));
  }, [sales]);

  useEffect(() => {
    if (paymentMethods.length > 0) {
      localStorage.setItem('paymentMethods', JSON.stringify(paymentMethods));
    }
  }, [paymentMethods]);

  useEffect(() => {
    if (platforms.length > 0) {
      localStorage.setItem('platforms', JSON.stringify(platforms));
    }
  }, [platforms]);

  useEffect(() => {
    localStorage.setItem('budgets', JSON.stringify(budgets));
  }, [budgets]);

  useEffect(() => {
    const savedMovements = localStorage.getItem('stockMovements');
    setStockMovements(savedMovements ? JSON.parse(savedMovements) : []);
    const savedPromotions = localStorage.getItem('promotions');
    setPromotions(savedPromotions ? JSON.parse(savedPromotions) : []);
  }, []);

  useEffect(() => {
    if (stockMovements.length > 0) {
      localStorage.setItem('stockMovements', JSON.stringify(stockMovements));
    }
  }, [stockMovements]);

  useEffect(() => {
    localStorage.setItem('promotions', JSON.stringify(promotions));
  }, [promotions]);

  useEffect(() => {
    const savedCustomers = localStorage.getItem('customers');
    setCustomers(savedCustomers ? JSON.parse(savedCustomers) : []);
  }, []);

  useEffect(() => {
    localStorage.setItem('customers', JSON.stringify(customers));
  }, [customers]);

  const addProduct = (product: Omit<Product, 'id' | 'createdAt'>) => {
    const newProduct: Product = {
      ...product,
      id: Date.now().toString(),
      createdAt: new Date().toISOString()
    };
    setProducts(prev => [...prev, newProduct]);
  };

  const updateProduct = (id: string, updates: Partial<Product>) => {
    setProducts(prev => prev.map(p => p.id === id ? { ...p, ...updates } : p));
  };

  const deleteProduct = (id: string) => {
    setProducts(prev => prev.filter(p => p.id !== id));
  };

  const addSale = (sale: Omit<Sale, 'id' | 'createdAt'>) => {
    const newSale: Sale = {
      ...sale,
      id: Date.now().toString(),
      createdAt: new Date().toISOString()
    };
    setSales(prev => [...prev, newSale]);
    
    // Update stock
    sale.products.forEach(sp => {
      updateProduct(sp.productId, {
        stock: products.find(p => p.id === sp.productId)!.stock - sp.quantity
      });
    });
  };

  const updateSaleStatus = (id: string, status: Sale['status']) => {
    setSales(prev => prev.map(s => s.id === id ? { ...s, status } : s));
  };

  const addPaymentMethod = (method: Omit<PaymentMethod, 'id'>) => {
    const newMethod: PaymentMethod = { ...method, id: Date.now().toString() };
    setPaymentMethods(prev => [...prev, newMethod]);
  };

  const togglePaymentMethod = (id: string) => {
    setPaymentMethods(prev => prev.map(m => m.id === id ? { ...m, enabled: !m.enabled } : m));
  };

  const deletePaymentMethod = (id: string) => {
    setPaymentMethods(prev => prev.filter(m => m.id !== id));
  };

  const addPlatform = (platform: Omit<Platform, 'id'>) => {
    const newPlatform: Platform = { ...platform, id: Date.now().toString() };
    setPlatforms(prev => [...prev, newPlatform]);
  };

  const togglePlatform = (id: string) => {
    setPlatforms(prev => prev.map(p => p.id === id ? { ...p, enabled: !p.enabled } : p));
  };

  const deletePlatform = (id: string) => {
    setPlatforms(prev => prev.filter(p => p.id !== id));
  };

  const addBudget = (budget: Omit<Budget, 'id' | 'number' | 'createdAt'>) => {
    const budgetCount = budgets.length + 1;
    const newBudget: Budget = {
      ...budget,
      id: Date.now().toString(),
      number: `ORC-${String(budgetCount).padStart(4, '0')}`,
      createdAt: new Date().toISOString()
    };
    setBudgets(prev => [...prev, newBudget]);
  };

  const updateBudget = (id: string, updates: Partial<Budget>) => {
    setBudgets(prev => prev.map(b => b.id === id ? { ...b, ...updates } : b));
  };

  const updateBudgetStatus = (id: string, status: Budget['status']) => {
    setBudgets(prev => prev.map(b => b.id === id ? { ...b, status } : b));
  };

  const deleteBudget = (id: string) => {
    setBudgets(prev => prev.filter(b => b.id !== id));
  };

  const convertBudgetToSale = (budgetId: string, paymentMethod: string, platform: string) => {
    const budget = budgets.find(b => b.id === budgetId);
    if (!budget) return;

    addSale({
      products: budget.items.map(item => ({
        productId: item.productId,
        productName: item.productName,
        quantity: item.quantity,
        price: item.unitPrice
      })),
      total: budget.total,
      paymentMethod,
      platform,
      customerName: budget.customerName,
      customerEmail: budget.customerEmail,
      status: 'pending'
    });

    updateBudgetStatus(budgetId, 'converted');
  };

  const addStockMovement = (movement: Omit<StockMovement, 'id' | 'createdAt'>) => {
    const newMovement: StockMovement = {
      ...movement,
      id: Date.now().toString(),
      createdAt: new Date().toISOString()
    };
    setStockMovements(prev => [...prev, newMovement]);
    
    // Update product stock
    updateProduct(movement.productId, { stock: movement.newStock });
  };

  const getStockMovements = () => {
    return [...stockMovements].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  };

  const addPromotion = (promotion: Omit<Promotion, 'id' | 'createdAt' | 'usageCount'>) => {
    const newPromotion: Promotion = {
      ...promotion,
      id: Date.now().toString(),
      usageCount: 0,
      createdAt: new Date().toISOString()
    };
    setPromotions(prev => [...prev, newPromotion]);
  };

  const updatePromotion = (id: string, updates: Partial<Promotion>) => {
    setPromotions(prev => prev.map(p => p.id === id ? { ...p, ...updates } : p));
  };

  const deletePromotion = (id: string) => {
    setPromotions(prev => prev.filter(p => p.id !== id));
  };

  const togglePromotion = (id: string) => {
    setPromotions(prev => prev.map(p => p.id === id ? { ...p, enabled: !p.enabled } : p));
  };

  const getActivePromotions = (): Promotion[] => {
    const now = new Date();
    return promotions.filter(p => {
      if (!p.enabled) return false;
      if (new Date(p.startDate) > now) return false;
      if (new Date(p.endDate) < now) return false;
      if (p.usageLimit && p.usageCount >= p.usageLimit) return false;
      return true;
    });
  };

  const calculatePromotionDiscount = (promotionId: string, saleProducts: { productId: string; quantity: number; price: number }[]): number => {
    const promotion = promotions.find(p => p.id === promotionId);
    if (!promotion) return 0;

    // Filtrar produtos elegíveis
    let eligibleProducts = saleProducts;
    if (promotion.productIds.length > 0) {
      eligibleProducts = saleProducts.filter(sp => promotion.productIds.includes(sp.productId));
    }
    if (promotion.categoryFilter) {
      const categoryProducts = products.filter(p => p.category === promotion.categoryFilter).map(p => p.id);
      eligibleProducts = eligibleProducts.filter(sp => categoryProducts.includes(sp.productId));
    }

    const eligibleTotal = eligibleProducts.reduce((sum, sp) => sum + (sp.price * sp.quantity), 0);
    const totalPurchase = saleProducts.reduce((sum, sp) => sum + (sp.price * sp.quantity), 0);

    // Verificar valor mínimo de compra
    if (promotion.minPurchase && totalPurchase < promotion.minPurchase) return 0;

    let discount = 0;
    switch (promotion.type) {
      case 'percentage':
        discount = eligibleTotal * (promotion.value / 100);
        break;
      case 'fixed':
        discount = Math.min(promotion.value, eligibleTotal);
        break;
      case 'buyXgetY': {
        const buyQty = promotion.buyQuantity || 2;
        const getQty = promotion.getQuantity || 1;
        eligibleProducts.forEach(sp => {
          const sets = Math.floor(sp.quantity / (buyQty + getQty));
          discount += sets * getQty * sp.price;
        });
        break;
      }
      case 'freeShipping':
        discount = promotion.value; // valor do frete
        break;
    }

    // Aplicar desconto máximo
    if (promotion.maxDiscount && discount > promotion.maxDiscount) {
      discount = promotion.maxDiscount;
    }

    return Math.round(discount * 100) / 100;
  };

  const addCustomer = (customer: Omit<Customer, 'id' | 'createdAt' | 'updatedAt' | 'totalPurchases' | 'totalSpent'>) => {
    const newCustomer: Customer = {
      ...customer,
      id: Date.now().toString(),
      totalPurchases: 0,
      totalSpent: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    setCustomers(prev => [...prev, newCustomer]);
  };

  const updateCustomer = (id: string, updates: Partial<Customer>) => {
    setCustomers(prev => prev.map(c => c.id === id ? { ...c, ...updates, updatedAt: new Date().toISOString() } : c));
  };

  const deleteCustomer = (id: string) => {
    setCustomers(prev => prev.filter(c => c.id !== id));
  };

  return (
    <StoreContext.Provider value={{
      products,
      sales,
      paymentMethods,
      platforms,
      budgets,
      stockMovements,
      promotions,
      addProduct,
      updateProduct,
      deleteProduct,
      addSale,
      updateSaleStatus,
      addPaymentMethod,
      togglePaymentMethod,
      deletePaymentMethod,
      addPlatform,
      togglePlatform,
      deletePlatform,
      addBudget,
      updateBudget,
      updateBudgetStatus,
      deleteBudget,
      convertBudgetToSale,
      addStockMovement,
      getStockMovements,
      addPromotion,
      updatePromotion,
      deletePromotion,
      togglePromotion,
      getActivePromotions,
      calculatePromotionDiscount,
      customers,
      addCustomer,
      updateCustomer,
      deleteCustomer
    }}>
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const context = useContext(StoreContext);
  if (context === undefined) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return context;
}
