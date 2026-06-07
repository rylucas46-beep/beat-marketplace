'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { FiSend } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { newsletterAPI } from '@/lib/api';

export default function Newsletter() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    try {
      await newsletterAPI.subscribe(email);
      toast.success('Inscrição realizada com sucesso!');
      setEmail('');
    } catch (e) {
      if (e.response?.status === 409) {
        toast.error('Email já inscrito');
      } else {
        toast.error('Erro ao realizar inscrição');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} className="text-center max-w-xl mx-auto">
      <h3 className="text-xl font-bold text-white mb-2">Fique por dentro das novidades</h3>
      <p className="text-gray-400 text-sm mb-6">Receba beats exclusivos e promoções diretamente no seu email</p>
      <form onSubmit={handleSubmit} className="flex gap-2">
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
          placeholder="Seu melhor email" required
          className="input-field flex-1" />
        <button type="submit" disabled={loading}
          className="btn-primary flex items-center gap-2 px-5">
          <FiSend className="w-4 h-4" />
          {loading ? 'Enviando...' : 'Inscrever'}
        </button>
      </form>
    </motion.div>
  );
}
