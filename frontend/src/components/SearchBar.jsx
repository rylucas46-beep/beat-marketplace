'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { FiSearch } from 'react-icons/fi';

export default function SearchBar({ large = true }) {
  const [query, setQuery] = useState('');
  const router = useRouter();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/beats?search=${encodeURIComponent(query.trim())}`);
    }
  };

  return (
    <form onSubmit={handleSubmit} className={`relative mx-auto ${large ? 'max-w-2xl' : 'max-w-md'}`}>
      <div className="relative">
        <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Pesquise por nome, gênero, BPM, tags..."
          className={`w-full bg-dark-100/80 border border-gray-700/50 rounded-2xl text-white placeholder-gray-500 focus:outline-none focus:border-neon-purple focus:ring-2 focus:ring-neon-purple/20 transition-all ${large ? 'pl-12 pr-6 py-4 text-lg' : 'pl-10 pr-4 py-3 text-sm'}`}
        />
        <button type="submit"
          className={`absolute right-2 top-1/2 -translate-y-1/2 bg-gradient-to-r from-neon-purple to-neon-blue text-white rounded-xl hover:shadow-lg hover:shadow-neon-purple/25 transition-all ${large ? 'px-6 py-2.5' : 'px-4 py-1.5 text-sm'}`}>
          Buscar
        </button>
      </div>
    </form>
  );
}
