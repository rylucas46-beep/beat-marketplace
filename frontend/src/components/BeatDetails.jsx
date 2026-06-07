'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { FiPlay, FiPause, FiHeart, FiShoppingCart, FiHeadphones, FiDownload, FiStar, FiShare2 } from 'react-icons/fi';
import { useAudio } from '@/context/AudioContext';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { favoritesAPI, beatsAPI } from '@/lib/api';
import { resolveMediaUrl } from '@/lib/media';
import toast from 'react-hot-toast';

export default function BeatDetails({ beat, reviews = [], isFavorited: initialFav = false, licenses = [] }) {
  const { play, currentBeat, isPlaying } = useAudio();
  const { user } = useAuth();
  const { addItem } = useCart();
  const [selectedLicense, setSelectedLicense] = useState(licenses[0] || null);
  const [isFav, setIsFav] = useState(initialFav);
  const [userRating, setUserRating] = useState(0);
  const [comment, setComment] = useState('');

  const isCurrentTrack = currentBeat?.id === beat.id;
  const audioUrl = `${process.env.NEXT_PUBLIC_API_URL?.replace('/api', '') || 'http://localhost:3001'}${beat.audio_url}`;

  const handlePlay = () => {
    play({ ...beat, audio_url: audioUrl });
  };

  const handleFavorite = async () => {
    if (!user) return toast.error('Faça login para favoritar');
    try {
      if (isFav) {
        await favoritesAPI.remove(beat.id);
        setIsFav(false);
        toast.success('Removido dos favoritos');
      } else {
        await favoritesAPI.add(beat.id);
        setIsFav(true);
        toast.success('Adicionado aos favoritos');
      }
    } catch (e) {
      toast.error('Erro ao favoritar');
    }
  };

  const handleAddToCart = async () => {
    if (!user) return toast.error('Faça login para comprar');
    if (!selectedLicense) return toast.error('Selecione uma licença');
    await addItem(beat.id, selectedLicense.id);
  };

  const handleReview = async (e) => {
    e.preventDefault();
    if (!user) return toast.error('Faça login para avaliar');
    if (userRating === 0) return toast.error('Selecione uma nota');
    try {
      await (await import('@/lib/api')).reviewsAPI.create({ beat_id: beat.id, rating: userRating, comment });
      toast.success('Avaliação enviada!');
      setComment('');
      setUserRating(0);
    } catch (e) {
      toast.error('Erro ao enviar avaliação');
    }
  };

  const totalPrice = selectedLicense
    ? (parseFloat(beat.price) * parseFloat(selectedLicense.price_multiplier)).toFixed(2)
    : parseFloat(beat.price).toFixed(2);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            className="card p-6">
            <div className="flex flex-col md:flex-row gap-6">
              <div className="w-full md:w-64 flex-shrink-0">
                <img src={resolveMediaUrl(beat.cover_url)} alt={beat.title} className="w-full aspect-square rounded-xl object-cover shadow-lg" />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between">
                  <div>
                    <h1 className="text-2xl md:text-3xl font-bold text-white">{beat.title}</h1>
                    <p className="text-gray-400 mt-1">por <span className="text-neon-purple">{beat.producer_name}</span></p>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={handleFavorite}
                      className={`p-3 rounded-xl border transition-all ${isFav ? 'bg-red-500/20 border-red-500/50 text-red-400' : 'bg-dark-300 border-gray-700 text-gray-400 hover:text-red-400'}`}>
                      <FiHeart className={`w-5 h-5 ${isFav ? 'fill-red-400' : ''}`} />
                    </button>
                    <button className="p-3 bg-dark-300 rounded-xl border border-gray-700 text-gray-400 hover:text-neon-blue transition-all">
                      <FiShare2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap gap-4 mt-4">
                  <div className="px-4 py-2 bg-dark-300 rounded-xl text-center">
                    <p className="text-xs text-gray-500">Gênero</p>
                    <p className="text-sm text-white font-medium">{beat.genre}</p>
                  </div>
                  <div className="px-4 py-2 bg-dark-300 rounded-xl text-center">
                    <p className="text-xs text-gray-500">BPM</p>
                    <p className="text-sm text-white font-medium">{beat.bpm}</p>
                  </div>
                  {beat.key && (
                    <div className="px-4 py-2 bg-dark-300 rounded-xl text-center">
                      <p className="text-xs text-gray-500">Tom</p>
                      <p className="text-sm text-white font-medium">{beat.key}</p>
                    </div>
                  )}
                  <div className="px-4 py-2 bg-dark-300 rounded-xl text-center">
                    <p className="text-xs text-gray-500">Plays</p>
                    <p className="text-sm text-white font-medium">{beat.plays_count?.toLocaleString()}</p>
                  </div>
                  <div className="px-4 py-2 bg-dark-300 rounded-xl text-center">
                    <p className="text-xs text-gray-500">Downloads</p>
                    <p className="text-sm text-white font-medium">{beat.downloads_count}</p>
                  </div>
                </div>

                {beat.tags && beat.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-4">
                    {beat.tags.map((tag) => (
                      <span key={tag} className="px-3 py-1 bg-dark-300 text-xs text-gray-400 rounded-full border border-gray-700">#{tag}</span>
                    ))}
                  </div>
                )}

                {beat.description && (
                  <p className="mt-4 text-gray-400 text-sm leading-relaxed">{beat.description}</p>
                )}

                <div className="flex items-center gap-3 mt-6">
                  <button onClick={handlePlay}
                    className="btn-primary flex items-center gap-2 px-8 py-3 text-base">
                    {isCurrentTrack && isPlaying ? (
                      <><FiPause className="w-5 h-5" /> Pausar</>
                    ) : (
                      <><FiPlay className="w-5 h-5" /> Ouvir Preview</>
                    )}
                  </button>
                  <button onClick={handleAddToCart}
                    className="btn-secondary flex items-center gap-2 px-6 py-3">
                    <FiShoppingCart className="w-5 h-5" /> Adicionar ao Carrinho
                  </button>
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            className="card p-6">
            <h2 className="text-lg font-semibold text-white mb-6">Avaliações</h2>
            {reviews.length > 0 ? (
              <div className="space-y-4">
                {reviews.map((review) => (
                  <div key={review.id} className="flex gap-3 p-4 bg-dark-300 rounded-xl">
                    <img src={review.user_avatar} alt="" className="w-10 h-10 rounded-full object-cover flex-shrink-0" />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-white">{review.user_name}</span>
                        <div className="flex gap-0.5">
                          {Array.from({ length: 5 }, (_, i) => (
                            <FiStar key={i} className={`w-3 h-3 ${i < review.rating ? 'text-neon-gold fill-neon-gold' : 'text-gray-600'}`} />
                          ))}
                        </div>
                      </div>
                      {review.comment && <p className="text-sm text-gray-400 mt-1">{review.comment}</p>}
                      <p className="text-xs text-gray-600 mt-1">{new Date(review.created_at).toLocaleDateString('pt-BR')}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-sm">Nenhuma avaliação ainda. Seja o primeiro!</p>
            )}

            {user && (
              <form onSubmit={handleReview} className="mt-6 pt-6 border-t border-gray-800">
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-sm text-gray-400">Sua nota:</span>
                  {Array.from({ length: 5 }, (_, i) => (
                    <button key={i} type="button" onClick={() => setUserRating(i + 1)}>
                      <FiStar className={`w-5 h-5 ${i < userRating ? 'text-neon-gold fill-neon-gold' : 'text-gray-600 hover:text-gray-400'} transition-colors`} />
                    </button>
                  ))}
                </div>
                <textarea value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Escreva um comentário (opcional)..."
                  className="input-field mb-3" rows="3" />
                <button type="submit" className="btn-primary text-sm">Enviar Avaliação</button>
              </form>
            )}
          </motion.div>
        </div>

        <div className="space-y-6">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
            className="card p-6 sticky top-24">
            <h2 className="text-lg font-semibold text-white mb-4">Licenças</h2>
            <div className="space-y-3">
              {licenses.map((license) => {
                const price = (parseFloat(beat.price) * parseFloat(license.price_multiplier)).toFixed(2);
                const selected = selectedLicense?.id === license.id;
                return (
                  <button key={license.id} onClick={() => setSelectedLicense(license)}
                    className={`w-full p-4 rounded-xl border text-left transition-all ${selected ? 'bg-neon-purple/10 border-neon-purple' : 'bg-dark-300 border-gray-700 hover:border-gray-500'}`}>
                    <div className="flex justify-between items-start mb-1">
                      <span className={`font-semibold text-sm ${selected ? 'text-neon-purple' : 'text-white'}`}>{license.name}</span>
                      <span className="font-bold text-gradient-gold">R$ {price}</span>
                    </div>
                    <p className="text-xs text-gray-500">{license.description}</p>
                  </button>
                );
              })}
            </div>

            <div className="mt-6 pt-4 border-t border-gray-800">
              <div className="flex justify-between items-center mb-4">
                <span className="text-gray-400">Total:</span>
                <span className="text-2xl font-bold text-gradient-gold">R$ {totalPrice}</span>
              </div>
              <button onClick={handleAddToCart} className="btn-primary w-full flex items-center justify-center gap-2">
                <FiShoppingCart className="w-5 h-5" /> Adicionar ao Carrinho
              </button>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
