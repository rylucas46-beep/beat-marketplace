'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import BeatCard from '@/components/BeatCard';
import FilterPanel from '@/components/FilterPanel';
import LoadingSpinner from '@/components/LoadingSpinner';
import SearchBar from '@/components/SearchBar';
import { beatsAPI } from '@/lib/api';

function BeatsContent() {
  const searchParams = useSearchParams();
  const [beats, setBeats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [filters, setFilters] = useState({
    genre: searchParams.get('genre') || '',
    bpm_min: '',
    bpm_max: '',
    price_min: '',
    price_max: '',
    search: searchParams.get('search') || '',
    sort: 'popular',
  });

  useEffect(() => {
    const genre = searchParams.get('genre');
    const search = searchParams.get('search');
    if (genre || search) {
      setFilters(prev => ({ ...prev, genre: genre || prev.genre, search: search || prev.search }));
    }
  }, [searchParams]);

  const loadBeats = async () => {
    setLoading(true);
    try {
      const params = { ...filters, page: pagination.page, limit: 12 };
      Object.keys(params).forEach(key => { if (!params[key]) delete params[key]; });

      const res = await beatsAPI.getAll(params);
      setBeats(res.data.beats);
      setPagination(res.data.pagination);
    } catch (e) {
      console.error('Beats load error:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBeats();
  }, [filters, pagination.page]);

  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  return (
    <div className="min-h-screen pt-24 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
            Catálogo de <span className="text-gradient">Beats</span>
          </h1>
          <p className="text-gray-400">{pagination.total} beats disponíveis</p>
        </motion.div>

        <div className="mb-6">
          <SearchBar large={false} />
        </div>

        <FilterPanel filters={filters} onFilterChange={handleFilterChange} />

        {loading ? (
          <LoadingSpinner />
        ) : beats.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-gray-500 text-lg">Nenhum beat encontrado</p>
            <p className="text-gray-600 text-sm mt-2">Tente ajustar os filtros</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
              {beats.map((beat, i) => (
                <BeatCard key={beat.id} beat={beat} index={i} />
              ))}
            </div>

            {pagination.totalPages > 1 && (
              <div className="flex justify-center gap-2 mt-12">
                <button onClick={() => setPagination(prev => ({ ...prev, page: Math.max(1, prev.page - 1) }))}
                  disabled={pagination.page <= 1}
                  className="px-4 py-2 bg-dark-200 rounded-xl border border-gray-700 text-gray-400 disabled:opacity-50 hover:border-neon-purple/50 transition-all">
                  Anterior
                </button>
                {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map((p) => (
                  <button key={p} onClick={() => setPagination(prev => ({ ...prev, page: p }))}
                    className={`w-10 h-10 rounded-xl text-sm font-medium transition-all ${p === pagination.page ? 'bg-neon-purple text-white' : 'bg-dark-200 text-gray-400 border border-gray-700 hover:border-neon-purple/50'}`}>
                    {p}
                  </button>
                ))}
                <button onClick={() => setPagination(prev => ({ ...prev, page: Math.min(prev.totalPages, prev.page + 1) }))}
                  disabled={pagination.page >= pagination.totalPages}
                  className="px-4 py-2 bg-dark-200 rounded-xl border border-gray-700 text-gray-400 disabled:opacity-50 hover:border-neon-purple/50 transition-all">
                  Próxima
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default function BeatsPage() {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <BeatsContent />
    </Suspense>
  );
}
