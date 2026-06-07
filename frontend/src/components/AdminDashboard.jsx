'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiUsers, FiMusic, FiDollarSign, FiShoppingBag, FiTrendingUp } from 'react-icons/fi';
import { adminAPI, beatsAPI } from '@/lib/api';
import { resolveMediaUrl } from '@/lib/media';
import UploadBeat from './UploadBeat';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [topBeats, setTopBeats] = useState([]);
  const [recentPurchases, setRecentPurchases] = useState([]);
  const [monthlyRevenue, setMonthlyRevenue] = useState([]);
  const [categories, setCategories] = useState([]);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
    beatsAPI.getCategories().then(r => setCategories(r.data.categories)).catch(() => {});
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await adminAPI.getDashboard();
      setStats(res.data.stats);
      setTopBeats(res.data.topBeats);
      setRecentPurchases(res.data.recentPurchases);
      setMonthlyRevenue(res.data.monthlyRevenue);
    } catch (e) {
      console.error('Admin load error:', e);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    { label: 'Usuários', value: stats?.totalUsers || 0, icon: FiUsers, color: 'from-blue-500 to-blue-700' },
    { label: 'Beats', value: stats?.totalBeats || 0, icon: FiMusic, color: 'from-purple-500 to-purple-700' },
    { label: 'Vendas', value: stats?.totalSales || 0, icon: FiShoppingBag, color: 'from-emerald-500 to-emerald-700' },
    { label: 'Receita Total', value: `R$ ${(stats?.totalRevenue || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`, icon: FiDollarSign, color: 'from-amber-500 to-amber-700' },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-12 h-12 border-4 border-dark-300 border-t-neon-purple rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white">Painel Administrativo</h1>
          <p className="text-gray-400">Gerencie sua plataforma de beats</p>
        </div>
      </div>

      <div className="flex gap-2 mb-8 overflow-x-auto pb-2">
        {[
          { key: 'dashboard', label: 'Dashboard' },
          { key: 'upload', label: 'Upload Beat' },
          { key: 'beats', label: 'Gerenciar Beats' },
        ].map((tab) => (
          <button key={tab.key} onClick={() => setActiveTab(tab.key)}
            className={`px-5 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${activeTab === tab.key ? 'bg-neon-purple text-white' : 'bg-dark-200 text-gray-400 hover:text-white border border-gray-800'}`}>
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'dashboard' && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {statCards.map((card, i) => (
              <motion.div key={card.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
                className="card p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-400 text-sm">{card.label}</p>
                    <p className="text-2xl font-bold text-white mt-1">{card.value}</p>
                  </div>
                  <div className={`p-3 rounded-xl bg-gradient-to-br ${card.color}`}>
                    <card.icon className="w-6 h-6 text-white" />
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
              className="card p-6">
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <FiTrendingUp className="text-neon-purple" /> Beats Mais Vendidos
              </h3>
              <div className="space-y-3">
                {topBeats.map((beat, i) => (
                  <div key={i} className="flex items-center justify-between p-3 bg-dark-300 rounded-xl">
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-bold text-gray-500">#{i + 1}</span>
                      <div>
                        <p className="text-sm text-white font-medium">{beat.title}</p>
                        <p className="text-xs text-gray-500">{beat.sales_count} vendas</p>
                      </div>
                    </div>
                    <span className="text-sm font-semibold text-gradient-gold">R$ {parseFloat(beat.revenue || 0).toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
              className="card p-6">
              <h3 className="text-lg font-semibold text-white mb-4">Vendas Recentes</h3>
              <div className="space-y-3">
                {recentPurchases.map((purchase, i) => (
                  <div key={i} className="flex items-center justify-between p-3 bg-dark-300 rounded-xl">
                    <div>
                      <p className="text-sm text-white font-medium">{purchase.beat_title}</p>
                      <p className="text-xs text-gray-500">{purchase.user_name}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-gradient-gold">R$ {parseFloat(purchase.amount).toFixed(2)}</p>
                      <p className="text-xs text-gray-600">{new Date(purchase.created_at).toLocaleDateString('pt-BR')}</p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      )}

      {activeTab === 'upload' && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="card p-6">
          <h2 className="text-xl font-bold text-white mb-6">Upload de Beat</h2>
          <p className="text-gray-400 text-sm mb-6">Faça upload do seu beat e preencha os detalhes. O sistema criará automaticamente no catálogo.</p>
          <UploadBeat categories={categories} onSuccess={loadData} />
        </motion.div>
      )}

      {activeTab === 'beats' && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="card p-6">
          <h2 className="text-xl font-bold text-white mb-6">Gerenciar Beats</h2>
          <BeatsManager />
        </motion.div>
      )}
    </div>
  );
}

function BeatsManager() {
  const [beats, setBeats] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminAPI.getAllBeats().then(r => setBeats(r.data.beats)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const toggleFeatured = async (beat) => {
    try {
      await beatsAPI.update(beat.id, { is_featured: !beat.is_featured });
      setBeats(beats.map(b => b.id === beat.id ? { ...b, is_featured: !b.is_featured } : b));
    } catch (e) { console.error(e); }
  };

  const togglePublished = async (beat) => {
    try {
      await beatsAPI.update(beat.id, { is_published: !beat.is_published });
      setBeats(beats.map(b => b.id === beat.id ? { ...b, is_published: !b.is_published } : b));
    } catch (e) { console.error(e); }
  };

  const deleteBeat = async (id) => {
    if (!confirm('Tem certeza?')) return;
    try {
      await beatsAPI.delete(id);
      setBeats(beats.filter(b => b.id !== id));
    } catch (e) { console.error(e); }
  };

  if (loading) return <div className="text-center py-8 text-gray-500">Carregando...</div>;

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-gray-400 border-b border-gray-800">
            <th className="text-left py-3 px-2">Beat</th>
            <th className="text-left py-3 px-2">Gênero</th>
            <th className="text-left py-3 px-2">Preço</th>
            <th className="text-left py-3 px-2">Plays</th>
            <th className="text-center py-3 px-2">Destaque</th>
            <th className="text-center py-3 px-2">Publicado</th>
            <th className="text-right py-3 px-2">Ações</th>
          </tr>
        </thead>
        <tbody>
          {beats.map((beat) => (
            <tr key={beat.id} className="border-b border-gray-800/50 hover:bg-dark-300/50">
              <td className="py-3 px-2">
                <div className="flex items-center gap-2">
                  <img src={resolveMediaUrl(beat.cover_url)} alt="" className="w-8 h-8 rounded object-cover" />
                  <span className="text-white font-medium">{beat.title}</span>
                </div>
              </td>
              <td className="py-3 px-2 text-gray-400">{beat.genre}</td>
              <td className="py-3 px-2 text-gradient-gold font-medium">R$ {parseFloat(beat.price).toFixed(2)}</td>
              <td className="py-3 px-2 text-gray-400">{beat.plays_count}</td>
              <td className="py-3 px-2 text-center">
                <button onClick={() => toggleFeatured(beat)}
                  className={`px-3 py-1 rounded-lg text-xs ${beat.is_featured ? 'bg-neon-gold/20 text-neon-gold border border-neon-gold/30' : 'bg-dark-300 text-gray-500 border border-gray-700'}`}>
                  {beat.is_featured ? 'Sim' : 'Não'}
                </button>
              </td>
              <td className="py-3 px-2 text-center">
                <button onClick={() => togglePublished(beat)}
                  className={`px-3 py-1 rounded-lg text-xs ${beat.is_published ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-red-500/20 text-red-400 border border-red-500/30'}`}>
                  {beat.is_published ? 'Sim' : 'Não'}
                </button>
              </td>
              <td className="py-3 px-2 text-right">
                <button onClick={() => deleteBeat(beat.id)} className="text-red-400 hover:text-red-300 text-xs">Excluir</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
