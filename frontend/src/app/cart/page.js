'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { FiTrash2, FiShoppingCart, FiArrowLeft } from 'react-icons/fi';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { purchasesAPI } from '@/lib/api';
import Link from 'next/link';
import toast from 'react-hot-toast';

export default function CartPage() {
  const { items, total, loading, removeItem, clearCart, fetchCart } = useCart();
  const { user } = useAuth();
  const router = useRouter();
  const [checkoutLoading, setCheckoutLoading] = useState(false);

  if (!user) {
    router.push('/login');
    return null;
  }

  const handleCheckout = async () => {
    setCheckoutLoading(true);
    try {
      for (const item of items) {
        await purchasesAPI.create({
          beat_id: item.id,
          license_id: item.license_id || item.cart_license_id,
          payment_method: 'card',
          payment_id: `manual_${Date.now()}`,
          cart_item_ids: [item.cart_item_id],
        });
      }
      toast.success('Compra realizada com sucesso!');
      await fetchCart();
    } catch (e) {
      toast.error(e.response?.data?.error || 'Erro ao processar compra');
    } finally {
      setCheckoutLoading(false);
    }
  };

  return (
    <div className="min-h-screen pt-24 pb-10">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white">Carrinho</h1>
            <p className="text-gray-400">{items.length} {items.length === 1 ? 'item' : 'itens'}</p>
          </div>
          {items.length > 0 && (
            <button onClick={clearCart} className="text-sm text-red-400 hover:text-red-300 transition-colors">Limpar Carrinho</button>
          )}
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-10 h-10 border-4 border-dark-300 border-t-neon-purple rounded-full animate-spin" />
          </div>
        ) : items.length === 0 ? (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            className="card p-16 text-center">
            <FiShoppingCart className="w-16 h-16 text-gray-600 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-white mb-2">Seu carrinho está vazio</h2>
            <p className="text-gray-400 mb-6">Adicione beats para começar sua compra</p>
            <Link href="/beats" className="btn-primary inline-flex items-center gap-2">
              <FiArrowLeft className="w-4 h-4" /> Explorar Catálogo
            </Link>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-4">
              {items.map((item) => (
                <motion.div key={item.cart_item_id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
                  className="card p-4 flex items-center gap-4">
                  <img src={item.cover_url} alt={item.title} className="w-16 h-16 md:w-20 md:h-20 rounded-xl object-cover flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <Link href={`/beats/${item.id}`} className="text-white font-medium hover:text-neon-purple transition-colors truncate block">{item.title}</Link>
                    <p className="text-gray-500 text-sm">{item.genre} | {item.license_name}</p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-gradient-gold font-bold">R$ {(parseFloat(item.price) * parseFloat(item.price_multiplier)).toFixed(2)}</p>
                  </div>
                  <button onClick={() => removeItem(item.cart_item_id)}
                    className="p-2 text-gray-500 hover:text-red-400 transition-colors">
                    <FiTrash2 className="w-4 h-4" />
                  </button>
                </motion.div>
              ))}
            </div>

            <div className="lg:col-span-1">
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                className="card p-6 sticky top-24">
                <h3 className="text-lg font-semibold text-white mb-4">Resumo</h3>
                <div className="space-y-2 mb-4">
                  {items.map((item) => (
                    <div key={item.cart_item_id} className="flex justify-between text-sm">
                      <span className="text-gray-400 truncate mr-2">{item.title}</span>
                      <span className="text-white">R$ {(parseFloat(item.price) * parseFloat(item.price_multiplier)).toFixed(2)}</span>
                    </div>
                  ))}
                </div>
                <div className="border-t border-gray-800 pt-4 flex justify-between items-center">
                  <span className="text-gray-400">Total</span>
                  <span className="text-2xl font-bold text-gradient-gold">R$ {total.toFixed(2)}</span>
                </div>
                <button onClick={handleCheckout} disabled={checkoutLoading || items.length === 0}
                  className="btn-primary w-full mt-6 py-3">
                  {checkoutLoading ? 'Processando...' : 'Finalizar Compra'}
                </button>
                <p className="text-center text-xs text-gray-600 mt-3">Pagamento via Stripe, PayPal ou Mercado Pago</p>
              </motion.div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
