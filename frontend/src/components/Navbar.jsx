'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { FiMenu, FiX, FiShoppingCart, FiHeart, FiUser, FiLogOut, FiHeadphones } from 'react-icons/fi';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { itemCount } = useCart();
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => { setIsOpen(false); }, [pathname]);

  const navLinks = [
    { href: '/', label: 'Início' },
    { href: '/beats', label: 'Catálogo' },
  ];

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'glass shadow-lg shadow-neon-purple/5' : 'bg-transparent'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 md:h-20">
          <Link href="/" className="flex items-center gap-2 group">
            <FiHeadphones className="w-8 h-8 text-neon-purple group-hover:text-neon-blue transition-colors" />
            <span className="text-xl font-bold text-gradient">BeatMarket</span>
          </Link>

          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link key={link.href} href={link.href}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${pathname === link.href ? 'text-white bg-dark-200' : 'text-gray-400 hover:text-white hover:bg-dark-200/50'}`}>
                {link.label}
              </Link>
            ))}
          </div>

          <div className="hidden md:flex items-center gap-3">
            <Link href="/cart" className="relative p-2 text-gray-400 hover:text-white transition-colors">
              <FiShoppingCart className="w-5 h-5" />
              {itemCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-neon-purple text-white text-xs rounded-full flex items-center justify-center font-bold">{itemCount}</span>
              )}
            </Link>

            {user ? (
              <div className="flex items-center gap-3">
                <Link href="/profile" className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-dark-200 transition-colors">
                  <img src={user.avatar_url} alt="" className="w-7 h-7 rounded-full object-cover" />
                  <span className="text-sm text-gray-300">{user.name}</span>
                </Link>
                {user.role === 'admin' && (
                  <Link href="/admin" className="px-3 py-1.5 text-xs bg-neon-purple/20 text-neon-purple rounded-lg border border-neon-purple/30 hover:bg-neon-purple/30 transition-colors">
                    Admin
                  </Link>
                )}
                <button onClick={logout} className="p-2 text-gray-400 hover:text-red-400 transition-colors">
                  <FiLogOut className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link href="/login" className="btn-ghost text-sm">Entrar</Link>
                <Link href="/register" className="btn-primary text-sm py-2 px-4">Cadastrar</Link>
              </div>
            )}
          </div>

          <button onClick={() => setIsOpen(!isOpen)} className="md:hidden p-2 text-gray-400 hover:text-white">
            {isOpen ? <FiX className="w-6 h-6" /> : <FiMenu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-dark-200 border-t border-gray-800">
            <div className="px-4 py-4 space-y-2">
              {navLinks.map((link) => (
                <Link key={link.href} href={link.href}
                  className={`block px-4 py-3 rounded-lg text-sm ${pathname === link.href ? 'text-white bg-dark-300' : 'text-gray-400 hover:text-white hover:bg-dark-300'}`}>
                  {link.label}
                </Link>
              ))}
              <Link href="/cart" className="flex items-center gap-2 px-4 py-3 text-gray-400 hover:text-white rounded-lg hover:bg-dark-300">
                <FiShoppingCart className="w-5 h-5" /> Carrinho {itemCount > 0 && `(${itemCount})`}
              </Link>
              {user ? (
                <>
                  <Link href="/profile" className="flex items-center gap-2 px-4 py-3 text-gray-400 hover:text-white rounded-lg hover:bg-dark-300">
                    <FiUser className="w-5 h-5" /> Perfil
                  </Link>
                  {user.role === 'admin' && (
                    <Link href="/admin" className="flex items-center gap-2 px-4 py-3 text-neon-purple rounded-lg hover:bg-dark-300">Admin</Link>
                  )}
                  <button onClick={logout} className="flex items-center gap-2 px-4 py-3 text-red-400 rounded-lg hover:bg-dark-300 w-full">Sair</button>
                </>
              ) : (
                <div className="flex gap-2 pt-2">
                  <Link href="/login" className="flex-1 text-center py-3 bg-dark-300 rounded-lg text-sm text-gray-300 hover:text-white">Entrar</Link>
                  <Link href="/register" className="flex-1 text-center py-3 bg-neon-purple rounded-lg text-sm text-white">Cadastrar</Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
