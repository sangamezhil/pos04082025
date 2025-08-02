"use client";

import React, { createContext, useContext, useReducer, ReactNode } from 'react';
import type { Product, Sale, CartItem } from '@/lib/types';

interface POSState {
  products: Product[];
  sales: Sale[];
}

type POSAction =
  | { type: 'ADD_PRODUCT'; payload: Product }
  | { type: 'UPDATE_PRODUCT'; payload: Product }
  | { type: 'DELETE_PRODUCT'; payload: string }
  | { type: 'ADD_SALE'; payload: { sale: Sale; cart: CartItem[] } };

const initialProducts: Product[] = [
  { id: '1', name: 'Classic T-Shirt', price: 15.99, stock: 50, category: 'Apparel', imageUrl: 'https://placehold.co/300x300' },
  { id: '2', name: 'Denim Jeans', price: 49.99, stock: 30, category: 'Apparel', imageUrl: 'https://placehold.co/300x300' },
  { id: '3', name: 'Running Shoes', price: 79.99, stock: 25, category: 'Footwear', imageUrl: 'https://placehold.co/300x300' },
  { id: '4', name: 'Leather Wallet', price: 25.00, stock: 60, category: 'Accessories', imageUrl: 'https://placehold.co/300x300' },
  { id: '5', name: 'Sunglasses', price: 19.99, stock: 40, category: 'Accessories', imageUrl: 'https://placehold.co/300x300' },
  { id: '6', name: 'Hoodie', price: 35.50, stock: 35, category: 'Apparel', imageUrl: 'https://placehold.co/300x300' },
  { id: '7', name: 'Beanie', price: 12.00, stock: 70, category: 'Accessories', imageUrl: 'https://placehold.co/300x300' },
  { id: '8', name: 'Sneakers', price: 55.00, stock: 20, category: 'Footwear', imageUrl: 'https://placehold.co/300x300' },
];

const initialState: POSState = {
  products: initialProducts,
  sales: [],
};

const POSContext = createContext<{
  state: POSState;
  dispatch: React.Dispatch<POSAction>;
} | undefined>(undefined);

const posReducer = (state: POSState, action: POSAction): POSState => {
  switch (action.type) {
    case 'ADD_PRODUCT':
      return { ...state, products: [...state.products, action.payload] };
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
    default:
      return state;
  }
};

export const POSProvider = ({ children }: { children: ReactNode }) => {
  const [state, dispatch] = useReducer(posReducer, initialState);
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
