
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
  { id: '1', name: 'Classic T-Shirt', price: 15.99, stock: 50, category: 'Apparel', imageUrl: 'https://images.unsplash.com/photo-1564864310852-e1e98eb07010?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHw2fHxBcHBhcmVsJTIwQ2xhc3NpYyUyMFQtU2hpcnR8ZW58MHx8fHwxNzU0MTM5MzM4fDA&ixlib=rb-4.1.0&q=80&w=1080', barcode: '1234567890123' },
  { id: '2', name: 'Denim Jeans', price: 49.99, stock: 30, category: 'Apparel', imageUrl: 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHw0fHxBcHBhcmVsJTIwRGVuaW0lMjBKZWFuc3xlbnwwfHx8fDE3NTQxMzkzMzh8MA&ixlib=rb-4.1.0&q=80&w=1080', barcode: '1234567890124' },
  { id: '3', name: 'Running Shoes', price: 79.99, stock: 25, category: 'Footwear', imageUrl: 'https://images.unsplash.com/photo-1511317590834-e985451ca5c7?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHw0fHxGb290d2VhciUyMFJ1bm5pbmclMjBTaG9lc3xlbnwwfHx8fDE3NTQxMzkzMzd8MA&ixlib=rb-4.1.0&q=80&w=1080', barcode: '1234567890125' },
  { id: '4', name: 'Leather Wallet', price: 25.00, stock: 60, category: 'Accessories', imageUrl: 'https://images.unsplash.com/photo-1676276550349-580c49631496?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHw0fHxBY2Nlc3NvcmllcyUyMExlYXRoZXIlMjBXYWxsZXR8ZW58MHx8fHwxNzU0MTM5MzM3fDA&ixlib=rb-4.1.0&q=80&w=1080', barcode: '1234567890126' },
  { id: '5', name: 'Sunglasses', price: 19.99, stock: 40, category: 'Accessories', imageUrl: 'https://images.unsplash.com/photo-1559070081-648fb00b2ed1?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHwxfHxBY2Nlc3NvcmllcyUyMFN1bmdsYXNzZXN8ZW58MHx8fHwxNzU0MTM5MzM3fDA&ixlib=rb-4.1.0&q=80&w=1080', barcode: '1234567890127' },
  { id: '6', name: 'Hoodie', price: 35.50, stock: 35, category: 'Apparel', imageUrl: 'https://images.unsplash.com/photo-1594308482008-40c1396b4dff?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHw2fHxBcHBhcmVsJTIwSG9vZGllfGVufDB8fHx8MTc1NDEzOTMzN3ww&ixlib=rb-4.1.0&q=80&w=1080', barcode: '1234567890128' },
  { id: '7', name: 'Beanie', price: 12.00, stock: 70, category: 'Accessories', imageUrl: 'https://images.unsplash.com/photo-1641760395906-8bf9c07b5a2f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHw3fHxBY2Nlc3NvcmllcyUyMEJlYW5pZXxlbnwwfHx8fDE3NTQxMzkzMzd8MA&ixlib=rb-4.1.0&q=80&w=1080', barcode: '1234567890129' },
  { id: '8', name: 'Sneakers', price: 55.00, stock: 20, category: 'Footwear', imageUrl: 'https://images.unsplash.com/photo-1542325059222-f8a794ccf28d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHwzfHxGb290d2VhciUyMFNuZWFrZXJzfGVufDB8fHx8MTc1NDEzOTMzN3ww&ixlib=rb-4.1.0&q=80&w=1080', barcode: '1234567890130' },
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
