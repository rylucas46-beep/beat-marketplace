'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiFilter, FiX } from 'react-icons/fi';

const genres = ['Trap', 'Drill', 'Boom Bap', 'Funk', 'R&B', 'Afro Beat', 'Pop', 'Reggaeton'];
const sortOptions = [
  { value: 'popular', label: 'Mais populares' },
  { value: 'newest', label: 'Mais recentes' },
  { value: 'price_asc', label: 'Menor preço' },
  { value: 'price_desc', label: 'Maior preço' },
  { value: 'bpm', label: 'BPM' },
];

export default function FilterPanel({ filters, onFilterChange }) {
  const [isOpen, setIsOpen] = useState(false);

  const updateFilter = (key, value) => {
    onFilterChange({ ...filters, [key]: value });
  };

  const clearFilters = () => {
    onFilterChange({ genre: '', bpm_min: '', bpm_max: '', price_min: '', price_max: '', sort: 'popular', search: '' });
  };

  const hasActiveFilters = filters.genre || filters.bpm_min || filters.bpm_max || filters.price_min || filters.price_max;

  return (
    <div className="mb-8">
      <div className="flex items-center justify-between">
        <button onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-2 px-4 py-2 bg-dark-200 rounded-xl border border-gray-700 text-gray-300 hover:border-neon-purple/50 transition-all">
          <FiFilter className="w-4 h-4" />
          Filtros
          {hasActiveFilters && <span className="w-2 h-2 bg-neon-purple rounded-full" />}
        </button>

        <div className="flex items-center gap-3">
          {hasActiveFilters && (
            <button onClick={clearFilters} className="text-sm text-gray-500 hover:text-red-400 transition-colors">
              Limpar filtros
            </button>
          )}
          <select value={filters.sort || 'popular'} onChange={(e) => updateFilter('sort', e.target.value)}
            className="bg-dark-200 border border-gray-700 rounded-xl px-4 py-2 text-sm text-gray-300 focus:outline-none focus:border-neon-purple">
            {sortOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden">
            <div className="mt-4 p-6 bg-dark-200 rounded-2xl border border-gray-800">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Gênero</label>
                  <div className="flex flex-wrap gap-2">
                    {genres.map((g) => (
                      <button key={g} onClick={() => updateFilter('genre', filters.genre === g.toLowerCase() ? '' : g.toLowerCase())}
                        className={`px-3 py-1.5 text-sm rounded-lg border transition-all ${filters.genre === g.toLowerCase() ? 'bg-neon-purple/20 border-neon-purple text-neon-purple' : 'bg-dark-300 border-gray-700 text-gray-400 hover:border-gray-500'}`}>
                        {g}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm text-gray-400 mb-2">BPM</label>
                  <div className="flex items-center gap-2">
                    <input type="number" placeholder="Mín" value={filters.bpm_min} onChange={(e) => updateFilter('bpm_min', e.target.value)}
                      className="input-field text-sm" min="40" max="300" />
                    <span className="text-gray-500">-</span>
                    <input type="number" placeholder="Máx" value={filters.bpm_max} onChange={(e) => updateFilter('bpm_max', e.target.value)}
                      className="input-field text-sm" min="40" max="300" />
                  </div>
                </div>

                <div>
                  <label className="block text-sm text-gray-400 mb-2">Preço (R$)</label>
                  <div className="flex items-center gap-2">
                    <input type="number" placeholder="Mín" value={filters.price_min} onChange={(e) => updateFilter('price_min', e.target.value)}
                      className="input-field text-sm" min="0" step="0.01" />
                    <span className="text-gray-500">-</span>
                    <input type="number" placeholder="Máx" value={filters.price_max} onChange={(e) => updateFilter('price_max', e.target.value)}
                      className="input-field text-sm" min="0" step="0.01" />
                  </div>
                </div>

                <div>
                  <label className="block text-sm text-gray-400 mb-2">Busca rápida</label>
                  <input type="text" placeholder="Nome, tag..." value={filters.search || ''} onChange={(e) => updateFilter('search', e.target.value)}
                    className="input-field text-sm" />
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
