export interface Product {
  id: string;
  name: string;
  price: number;
  stock: number;
  imageUrl: string;
  category: string;
  barcode: string;
}

export interface CartItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
}

export interface Payment {
  method: 'cash' | 'upi';
  amount: number;
}

export interface Sale {
  id: string;
  items: CartItem[];
  total: number;
  payments: Payment[];
  date: Date;
}

export interface User {
  id: string;
  name: string;
  username: string;
  password?: string;
  role: 'admin' | 'cashier';
}

export interface CompanyProfile {
  name: string;
  address: string;
  phone: string;
  email: string;
  website: string;
  taxId: string;
}
