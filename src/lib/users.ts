
export interface User {
  id: string;
  name: string;
  username: string;
  password?: string; // Should be hashed in a real app
  role: 'admin' | 'cashier';
}

// NOTE: This is a mock user database. 
// In a real application, this would be stored securely.
export const users: User[] = [
  { id: '1', name: 'Admin User', username: 'admin', password: 'admin', role: 'admin' },
  { id: '2', name: 'Cashier User', username: 'cashier', password: 'cashier', role: 'cashier' },
];
