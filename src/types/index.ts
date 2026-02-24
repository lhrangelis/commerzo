export type Permission = 'read' | 'write' | 'delete' | 'admin';

export interface ModulePermissions {
  dashboard: Permission[];
  products: Permission[];
  stock: Permission[];
  sales: Permission[];
  budgets: Permission[];
  customers: Permission[];
  promotions: Permission[];
  payments: Permission[];
  platforms: Permission[];
  analytics: Permission[];
  users: Permission[];
  audit: Permission[];
}

export interface UserRole {
  id: string;
  name: string; // Admin, Vendedor, Estoquista
  permissions: ModulePermissions;
  createdAt: string;
}

export interface ActivityLog {
  id: string;
  userId: string;
  userName: string;
  action: string; // Criou, Editou, Excluiu
  module: keyof ModulePermissions;
  targetId: string;
  targetName: string;
  details: string;
  createdAt: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  phone?: string;
  avatar?: string;
  roleId: string; // Referência ao UserRole
  createdAt: string;
  updatedAt: string;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  cost: number;
  stock: number;
  category: string;
  image: string;
  platforms: string[];
  createdAt: string;
}

export interface Sale {
  id: string;
  products: SaleProduct[];
  total: number;
  paymentMethod: string;
  platform: string;
  customerName: string;
  customerEmail: string;
  status: 'pending' | 'completed' | 'cancelled';
  promotionId?: string;
  promotionDiscount?: number;
  createdAt: string;
}

export interface SaleProduct {
  productId: string;
  productName: string;
  quantity: number;
  price: number;
}

export interface PaymentMethod {
  id: string;
  name: string;
  type: 'credit' | 'debit' | 'pix' | 'boleto' | 'cash' | 'other';
  enabled: boolean;
  fee: number;
}

export interface Platform {
  id: string;
  name: string;
  type: 'marketplace' | 'social' | 'website' | 'physical';
  enabled: boolean;
  commission: number;
}

export interface BudgetItem {
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  discount: number;
}

export interface Budget {
  id: string;
  number: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  items: BudgetItem[];
  subtotal: number;
  discount: number;
  total: number;
  notes: string;
  validUntil: string;
  status: 'draft' | 'sent' | 'approved' | 'rejected' | 'expired' | 'converted';
  createdAt: string;
}

export type StockMovementType = 'entrada' | 'saida' | 'ajuste' | 'transferencia' | 'perda';

export interface StockMovement {
  id: string;
  productId: string;
  productName: string;
  type: StockMovementType;
  quantity: number;
  previousStock: number;
  newStock: number;
  reason: string;
  userId: string;
  userName: string;
  createdAt: string;
}

export type PromotionType = 'percentage' | 'fixed' | 'buyXgetY' | 'freeShipping';

export interface Promotion {
  id: string;
  name: string;
  description: string;
  type: PromotionType;
  value: number; // percentual ou valor fixo
  buyQuantity?: number; // para buyXgetY
  getQuantity?: number; // para buyXgetY
  minPurchase?: number; // valor mínimo de compra
  maxDiscount?: number; // desconto máximo
  productIds: string[]; // produtos participantes (vazio = todos)
  categoryFilter?: string; // filtrar por categoria
  startDate: string;
  endDate: string;
  enabled: boolean;
  usageLimit?: number; // limite de usos
  usageCount: number; // quantas vezes já foi usada
  code?: string; // código promocional opcional
  createdAt: string;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  document: string; // CPF ou CNPJ
  type: 'person' | 'company';
  address: {
    street: string;
    number: string;
    complement: string;
    neighborhood: string;
    city: string;
    state: string;
    zipCode: string;
  };
  notes: string;
  tags: string[];
  totalPurchases: number;
  totalSpent: number;
  lastPurchase?: string;
  createdAt: string;
  updatedAt: string;
}
