'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { FiUser, FiMail, FiPackage, FiHeart, FiShoppingBag, FiLogOut } from 'react-icons/fi';
import { useAuth } from '@/context/AuthContext';
import { purchasesAPI, favoritesAPI } from '@/lib/api';
import LoadingSpinner from '@/components/LoadingSpinner';

export default function ProfilePage() {
  const { user, logout, updateProfile } = useAuth();
  const router = useRouter();
  const [tab, setTab] = useState('purchases');
  const [purchases, setPurchases] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState('');

  useEffect(() => {
    if (!user) { router.push('/login'); return; }
    setName(user.name);
    loadData();
  }, [user]);

  const loadData = async () => {
    try {
      const [purchasesRes, favRes] = await Promise.all([
        purchasesAPI.getAll(),
        favoritesAPI.getAll(),
      ]);
      setPurchases(purchasesRes.data.purchases);
      setFavorites(favRes.data.favorites);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateProfile = async () => {
    try {
      await updateProfile({ name });
      setEditing(false);
    } catch (e) {
      console.error(e);
    }
  };

  if (!user) return null;

  return (
    <div className="min-h-screen pt-24 pb-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
            <div className="card p-6 text-center sticky top-24">
              <img src={user.avatar_url} alt="" className="w-24 h-24 rounded-full object-cover mx-auto mb-4 border-2 border-neon-purple/50" />
              {editing ? (
                <div className="space-y-2 mb-4">
                  <input type="text" value={name} onChange={(e) => setName(e.target.value)}
                    className="input-field text-center" />
                  <div className="flex gap-2">
                    <button onClick={handleUpdateProfile} className="btn-primary text-xs py-2 flex-1">Salvar</button>
                    <button onClick={() => setEditing(false)} className="btn-secondary text-xs py-2 flex-1">Cancelar</button>
                  </div>
                </div>
              ) : (
                <>
                  <h2 className="text-lg font-bold text-white">{user.name}</h2>
                  <p className="text-gray-400 text-sm">{user.email}</p>
                  {user.role === 'admin' && (
                    <span className="inline-block mt-2 px-3 py-1 bg-neon-purple/20 text-neon-purple text-xs rounded-full border border-neon-purple/30">Admin</span>
                  )}
                  <button onClick={() => setEditing(true)} className="btn-ghost text-sm mt-2">Editar Perfil</button>
                </>
              )}
              <hr className="border-gray-800 my-4" />
              <nav className="space-y-1">
                {[
                  { key: 'purchases', label: 'Compras', icon: FiShoppingBag },
                  { key: 'favorites', label: 'Favoritos', icon: FiHeart },
                ].map((item) => (
                  <button key={item.key} onClick={() => setTab(item.key)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm transition-all ${tab === item.key ? 'bg-neon-purple/10 text-neon-purple' : 'text-gray-400 hover:text-white hover:bg-dark-300'}`}>
                    <item.icon className="w-4 h-4" />
                    {item.label}
                  </button>
                ))}
              </nav>
              <button onClick={logout} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-red-400 hover:bg-red-500/10 mt-4">
                <FiLogOut className="w-4 h-4" /> Sair
              </button>
            </div>
          </motion.div>

          <div className="lg:col-span-3">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} key={tab}>
              {tab === 'purchases' && (
                <div className="space-y-4">
                  <h2 className="text-2xl font-bold text-white">Minhas Compras</h2>
                  {loading ? <LoadingSpinner /> : purchases.length === 0 ? (
                    <div className="card p-12 text-center">
                      <FiPackage className="w-12 h-12 text-gray-600 mx-auto mb-4" />
                      <p className="text-gray-400">Nenhuma compra ainda</p>
                      <a href="/beats" className="btn-primary mt-4 inline-block">Explorar Beats</a>
                    </div>
                  ) : (
                    purchases.map((purchase) => (
                      <div key={purchase.id} className="card p-4 flex items-center gap-4">
                        <img src={purchase.beat_cover} alt="" className="w-16 h-16 rounded-xl object-cover" />
                        <div className="flex-1 min-w-0">
                          <p className="text-white font-medium truncate">{purchase.beat_title}</p>
                          <p className="text-gray-500 text-sm">{purchase.license_name}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-gradient-gold font-bold">R$ {parseFloat(purchase.amount).toFixed(2)}</p>
                          <p className="text-xs text-gray-600">{new Date(purchase.created_at).toLocaleDateString('pt-BR')}</p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {tab === 'favorites' && (
                <div className="space-y-4">
                  <h2 className="text-2xl font-bold text-white">Beats Favoritos</h2>
                  {loading ? <LoadingSpinner /> : favorites.length === 0 ? (
                    <div className="card p-12 text-center">
                      <FiHeart className="w-12 h-12 text-gray-600 mx-auto mb-4" />
                      <p className="text-gray-400">Nenhum favorito ainda</p>
                      <a href="/beats" className="btn-primary mt-4 inline-block">Explorar Beats</a>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                      {favorites.map((beat) => (
                        <a key={beat.id} href={`/beats/${beat.id}`} className="card p-3 group">
                          <img src={beat.cover_url} alt="" className="w-full aspect-square rounded-xl object-cover mb-3" />
                          <p className="text-white text-sm font-medium truncate group-hover:text-neon-purple transition-colors">{beat.title}</p>
                          <p className="text-gray-500 text-xs">{beat.genre}</p>
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
