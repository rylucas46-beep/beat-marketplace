'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { FiUser, FiMail, FiLock, FiHeadphones } from 'react-icons/fi';
import { useAuth } from '@/context/AuthContext';
import toast from 'react-hot-toast';

export default function RegisterPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !email || !password) return toast.error('Preencha todos os campos');
    if (password !== confirmPassword) return toast.error('Senhas não conferem');
    if (password.length < 6) return toast.error('Senha deve ter no mínimo 6 caracteres');

    setLoading(true);
    try {
      await register(name, email, password);
      toast.success('Conta criada com sucesso!');
      router.push('/');
    } catch (e) {
      toast.error(e.response?.data?.error || 'Erro ao cadastrar');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center pt-20 pb-10 px-4">
      <div className="absolute inset-0 bg-gradient-to-b from-neon-purple/5 via-transparent to-dark-500 pointer-events-none" />

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        className="relative z-10 w-full max-w-md">
        <div className="text-center mb-8">
          <FiHeadphones className="w-12 h-12 text-neon-purple mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-white">Criar Conta</h1>
          <p className="text-gray-400 mt-1">Junte-se à BeatMarket</p>
        </div>

        <div className="card p-8">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Nome</label>
              <div className="relative">
                <FiUser className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                <input type="text" value={name} onChange={(e) => setName(e.target.value)}
                  className="input-field pl-10" placeholder="Seu nome" required />
              </div>
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-1">Email</label>
              <div className="relative">
                <FiMail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                  className="input-field pl-10" placeholder="seu@email.com" required />
              </div>
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-1">Senha</label>
              <div className="relative">
                <FiLock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                <input type="password" value={password} onChange={(e) => setPassword(e.target.value)}
                  className="input-field pl-10" placeholder="Mínimo 6 caracteres" required minLength={6} />
              </div>
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-1">Confirmar Senha</label>
              <div className="relative">
                <FiLock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)}
                  className="input-field pl-10" placeholder="Repita a senha" required />
              </div>
            </div>

            <button type="submit" disabled={loading}
              className="btn-primary w-full py-3">
              {loading ? 'Cadastrando...' : 'Criar Conta'}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-gray-800">
            <p className="text-center text-sm text-gray-500 mb-4">Ou cadastre-se com</p>
            <div className="grid grid-cols-2 gap-3">
              <button className="flex items-center justify-center gap-2 px-4 py-3 bg-dark-300 rounded-xl border border-gray-700 text-gray-300 hover:border-neon-blue/50 hover:text-white text-sm">Google</button>
              <button className="flex items-center justify-center gap-2 px-4 py-3 bg-dark-300 rounded-xl border border-gray-700 text-gray-300 hover:border-neon-purple/50 hover:text-white text-sm">Discord</button>
            </div>
          </div>

          <p className="text-center text-sm text-gray-500 mt-6">
            Já tem conta?{' '}
            <Link href="/login" className="text-neon-purple hover:text-neon-blue transition-colors font-medium">Entrar</Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
