'use client';

import { createContext, useContext } from 'react';

export const AuthContext = createContext({ user: null, reloadUser: () => {}, logout: async () => {} });

export function useAuth() {
  return useContext(AuthContext);
}
