
import type { User } from './types';

// NOTE: This is a mock user database. 
// In a real application, this would be stored securely.
export const initialUsers: User[] = [
  { id: '1', name: 'Admin User', username: 'admin', password: 'admin', role: 'admin' },
  { id: '2', name: 'Cashier User', username: 'cashier', password: 'cashier', role: 'cashier' },
];
