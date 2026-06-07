'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { FiPlay, FiHeart, FiShoppingCart, FiHeadphones } from 'react-icons/fi';
import { useAudio } from '@/context/AudioContext';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { favoritesAPI } from '@/lib/api';
import { resolveMediaUrl } from '@/lib/media';
import toast from 'react-hot-toast';
import { useState } from 'react';

export default function BeatCard({ beat, index = 0 }) {
  const { play, currentBeat, isPlaying } = useAudio();
  const { user } = useAuth();
  const { addItem } = useCart();
  const [isFavorited, setIsFavorited] = useState(false);

  const isCurrentTrack = currentBeat?.id === beat.id && isPlaying;

  const handlePlay = (e) => {
    e.preventDefault();
    e.stopPropagation();
    play({ ...beat, audio_url: `${process.env.NEXT_PUBLIC_API_URL?.replace('/api', '') || 'http://localhost:3001'}${beat.audio_url}` });
  };

  const handleFavorite = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) return toast.error('Faça login para favoritar');
    try {
      await favoritesAPI.add(beat.id);
      setIsFavorited(true);
      toast.success('Adicionado aos favoritos');
    } catch (e) {
      if (e.response?.status === 409) toast.error('Já está nos favoritos');
      else toast.error('Erro ao favoritar');
    }
  };

  const handleAddToCart = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) return toast.error('Faça login para comprar');
    try {
      const licenses = await (await import('@/lib/api')).beatsAPI.getLicenses();
      const defaultLicense = licenses.data.licenses[0];
      if (defaultLicense) {
        await addItem(beat.id, defaultLicense.id);
      }
    } catch (e) {
      toast.error('Erro ao adicionar ao carrinho');
    }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: index * 0.05 }}
      viewport={{ once: true }}>
      <Link href={`/beats/${beat.id}`} className="card card-hover group block">
        <div className="relative aspect-square overflow-hidden bg-dark-300">
          <img src={resolveMediaUrl(beat.cover_url)} alt={beat.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
          <div className="absolute inset-0 bg-gradient-to-t from-dark-500/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

          <div className="absolute inset-0 flex items-center justify-center gap-3 opacity-0 group-hover:opacity-100 transition-all duration-300">
            <button onClick={handlePlay}
              className="p-4 bg-neon-purple rounded-full text-white hover:bg-neon-blue transition-all transform hover:scale-110 shadow-lg shadow-neon-purple/30">
              {isCurrentTrack ? (
                <span className="flex gap-0.5">
                  <span className="w-1 h-4 bg-white rounded-full animate-pulse" />
                  <span className="w-1 h-3 bg-white rounded-full animate-pulse" style={{ animationDelay: '0.2s' }} />
                  <span className="w-1 h-5 bg-white rounded-full animate-pulse" style={{ animationDelay: '0.4s' }} />
                </span>
              ) : (
                <FiPlay className="w-5 h-5 ml-0.5" />
              )}
            </button>
          </div>

          <div className="absolute top-3 left-3">
            <span className="px-2 py-1 bg-dark-500/80 backdrop-blur-sm text-xs text-neon-purple rounded-lg border border-neon-purple/30">
              {beat.genre}
            </span>
          </div>

          <div className="absolute top-3 right-3 flex gap-2">
            <button onClick={handleFavorite}
              className="p-2 bg-dark-500/80 backdrop-blur-sm rounded-lg text-gray-400 hover:text-red-400 transition-colors">
              <FiHeart className={`w-4 h-4 ${isFavorited ? 'fill-red-400 text-red-400' : ''}`} />
            </button>
          </div>
        </div>

        <div className="p-4">
          <h3 className="text-white font-semibold truncate group-hover:text-neon-purple transition-colors">{beat.title}</h3>
          <div className="flex items-center gap-3 mt-2 text-xs text-gray-500">
            <span className="flex items-center gap-1"><FiHeadphones className="w-3 h-3" /> {beat.plays_count?.toLocaleString()}</span>
            <span>{beat.bpm} BPM</span>
            {beat.key && <span>{beat.key}</span>}
          </div>

          <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-800">
            <span className="text-lg font-bold text-gradient-gold">
              R$ {parseFloat(beat.price).toFixed(2)}
            </span>
            <button onClick={handleAddToCart}
              className="p-2 bg-dark-300 rounded-lg text-gray-400 hover:text-white hover:bg-neon-purple transition-all">
              <FiShoppingCart className="w-4 h-4" />
            </button>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
