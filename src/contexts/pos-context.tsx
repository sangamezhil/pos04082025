
"use client";

import React, { createContext, useContext, useReducer, ReactNode, useEffect } from 'react';
import type { Product, Sale, CartItem, Payment, User, CompanyProfile } from '@/lib/types';
import { initialUsers } from '@/lib/users';

interface POSState {
  products: Product[];
  sales: Sale[];
  users: User[];
  companyProfile: CompanyProfile;
}

type POSAction =
  | { type: 'ADD_PRODUCT'; payload: Product }
  | { type: 'BULK_ADD_PRODUCTS'; payload: Product[] }
  | { type: 'UPDATE_PRODUCT'; payload: Product }
  | { type: 'DELETE_PRODUCT'; payload: string }
  | { type: 'ADD_SALE'; payload: { sale: Sale; cart: CartItem[] } }
  | { type: 'UPDATE_SALE_PAYMENTS'; payload: { saleId: string; payments: Payment[] } }
  | { type: 'ADD_USER'; payload: User }
  | { type: 'UPDATE_USER'; payload: User }
  | { type: 'DELETE_USER'; payload: string }
  | { type: 'UPDATE_COMPANY_PROFILE'; payload: CompanyProfile }
  | { type: 'SET_STATE'; payload: POSState };


const initialProducts: Product[] = [
  { id: '1', name: 'Classic T-Shirt', price: 15.99, stock: 50, category: 'Apparel', imageUrl: 'https://placehold.co/300x300.png', barcode: '1234567890123' },
  { id: '2', name: 'Denim Jeans', price: 49.99, stock: 30, category: 'Apparel', imageUrl: 'https://placehold.co/300x300.png', barcode: '1234567890124' },
  { id: '3', name: 'Running Shoes', price: 79.99, stock: 25, category: 'Footwear', imageUrl: 'https://placehold.co/300x300.png', barcode: '1234567890125' },
  { id: '4', name: 'Leather Wallet', price: 25.00, stock: 60, category: 'Accessories', imageUrl: 'https://placehold.co/300x300.png', barcode: '1234567890126' },
  { id: '5', name: 'Sunglasses', price: 19.99, stock: 40, category: 'Accessories', imageUrl: 'https://placehold.co/300x300.png', barcode: '1234567890127' },
  { id: '6', name: 'Hoodie', price: 35.50, stock: 35, category: 'Apparel', imageUrl: 'https://placehold.co/300x300.png', barcode: '1234567890128' },
  { id: '7', name: 'Beanie', price: 12.00, stock: 70, category: 'Accessories', imageUrl: 'https://placehold.co/300x300.png', barcode: '1234567890129' },
  { id: '8', name: 'Sneakers', price: 55.00, stock: 20, category: 'Footwear', imageUrl: 'https://placehold.co/300x300.png', barcode: '1234567890130' },
];

const initialCompanyProfile: CompanyProfile = {
    name: 'RetailFlow Inc.',
    address: '123 Market Street, Suite 456, San Francisco, CA 94103',
    phone: '(123) 456-7890',
    email: 'contact@retailflow.com',
    website: 'https://www.retailflow.com',
    taxId: 'TIN-123-456-789',
};

const initialState: POSState = {
  products: initialProducts,
  sales: [],
  users: initialUsers,
  companyProfile: initialCompanyProfile,
};

const POSContext = createContext<{
  state: POSState;
  dispatch: React.Dispatch<POSAction>;
} | undefined>(undefined);

const posReducer = (state: POSState, action: POSAction): POSState => {
  switch (action.type) {
    case 'ADD_PRODUCT':
      return { ...state, products: [...state.products, action.payload] };
    case 'BULK_ADD_PRODUCTS':
        // Avoid duplicates by checking barcode
        const existingBarcodes = new Set(state.products.map(p => p.barcode));
        const newProducts = action.payload.filter(p => !existingBarcodes.has(p.barcode));
      return { ...state, products: [...state.products, ...newProducts] };
    case 'UPDATE_PRODUCT':
      return {
        ...state,
        products: state.products.map((p) =>
          p.id === action.payload.id ? action.payload : p
        ),
      };
    case 'DELETE_PRODUCT':
      return {
        ...state,
        products: state.products.filter((p) => p.id !== action.payload),
      };
    case 'ADD_SALE': {
      const { sale, cart } = action.payload;
      const updatedProducts = state.products.map(product => {
        const itemInCart = cart.find(item => item.productId === product.id);
        if (itemInCart) {
          return { ...product, stock: product.stock - itemInCart.quantity };
        }
        return product;
      });
      return {
        ...state,
        sales: [...state.sales, sale],
        products: updatedProducts,
      };
    }
    case 'UPDATE_SALE_PAYMENTS': {
      return {
        ...state,
        sales: state.sales.map((sale) =>
          sale.id === action.payload.saleId ? { ...sale, payments: action.payload.payments } : sale
        ),
      };
    }
    case 'ADD_USER':
      return { ...state, users: [...state.users, action.payload] };
    case 'UPDATE_USER':
      return {
        ...state,
        users: state.users.map((u) =>
          u.id === action.payload.id ? action.payload : u
        ),
      };
    case 'DELETE_USER':
      return {
        ...state,
        users: state.users.filter((u) => u.id !== action.payload),
      };
    case 'UPDATE_COMPANY_PROFILE':
      return {
        ...state,
        companyProfile: action.payload
      };
    case 'SET_STATE':
        return action.payload;
    default:
      return state;
  }
};

const getInitialState = (): POSState => {
    if (typeof window === 'undefined') {
        return initialState;
    }
    const savedState = localStorage.getItem('posState');
    if (savedState) {
        try {
            const parsedState = JSON.parse(savedState);
            // Dates need to be converted back to Date objects
            if (parsedState.sales) {
              parsedState.sales = parsedState.sales.map((sale: Sale) => ({
                  ...sale,
                  date: new Date(sale.date)
              }));
            }
            // Add users to state if they don't exist from a previous version
            if (!parsedState.users) {
              parsedState.users = initialUsers;
            }
            if (!parsedState.companyProfile) {
                parsedState.companyProfile = initialCompanyProfile;
            }
            return parsedState;
        } catch (e) {
            console.error("Failed to parse state from localStorage", e);
            return initialState;
        }
    }
    return initialState;
};


export const POSProvider = ({ children }: { children: ReactNode }) => {
  const [state, dispatch] = useReducer(posReducer, getInitialState());

  useEffect(() => {
    localStorage.setItem('posState', JSON.stringify(state));
  }, [state]);

  return (
    <POSContext.Provider value={{ state, dispatch }}>
      {children}
    </POSContext.Provider>
  );
};

export const usePOS = () => {
  const context = useContext(POSContext);
  if (context === undefined) {
    throw new Error('usePOS must be used within a POSProvider');
  }
  return context;
};
