'use client';

import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { cartAPI } from '@/lib/api';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

const CartContext = createContext({});

export function CartProvider({ children }) {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);

  const fetchCart = useCallback(async () => {
    if (!user) {
      setItems([]);
      setTotal(0);
      return;
    }
    try {
      setLoading(true);
      const response = await cartAPI.get();
      setItems(response.data.cart || []);
      setTotal(response.data.total || 0);
    } catch (e) {
      console.error('Cart fetch error:', e);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const addItem = useCallback(async (beatId, licenseId) => {
    try {
      await cartAPI.add({ beat_id: beatId, license_id: licenseId });
      toast.success('Adicionado ao carrinho!');
      await fetchCart();
    } catch (e) {
      if (e.response?.status === 409) {
        toast.error('Item já está no carrinho');
      } else {
        toast.error('Erro ao adicionar ao carrinho');
      }
    }
  }, [fetchCart]);

  const removeItem = useCallback(async (itemId) => {
    try {
      await cartAPI.remove(itemId);
      toast.success('Item removido do carrinho');
      await fetchCart();
    } catch (e) {
      toast.error('Erro ao remover item');
    }
  }, [fetchCart]);

  const clearCart = useCallback(async () => {
    try {
      await cartAPI.clear();
      setItems([]);
      setTotal(0);
    } catch (e) {
      console.error('Clear cart error:', e);
    }
  }, []);

  const itemCount = items.length;

  return (
    <CartContext.Provider value={{ items, total, loading, itemCount, addItem, removeItem, clearCart, fetchCart }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
