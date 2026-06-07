'use client';

import Link from 'next/link';
import { FiHeadphones, FiMail, FiMapPin, FiInstagram, FiTwitter, FiYoutube } from 'react-icons/fi';
import Newsletter from './Newsletter';

export default function Footer() {
  return (
    <footer className="bg-dark-400 border-t border-gray-800/50 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
          <div className="space-y-4">
            <Link href="/" className="flex items-center gap-2">
              <FiHeadphones className="w-6 h-6 text-neon-purple" />
              <span className="text-lg font-bold text-gradient">BeatMarket</span>
            </Link>
            <p className="text-gray-400 text-sm leading-relaxed">
              A plataforma premium para artistas encontrarem os melhores beats. Descubra, compre e crie hits.
            </p>
            <div className="flex gap-3">
              <a href="#" className="p-2 bg-dark-200 rounded-lg text-gray-400 hover:text-neon-purple hover:border-neon-purple/50 border border-gray-700 transition-all"><FiInstagram className="w-4 h-4" /></a>
              <a href="#" className="p-2 bg-dark-200 rounded-lg text-gray-400 hover:text-neon-blue hover:border-neon-blue/50 border border-gray-700 transition-all"><FiTwitter className="w-4 h-4" /></a>
              <a href="#" className="p-2 bg-dark-200 rounded-lg text-gray-400 hover:text-red-400 hover:border-red-400/50 border border-gray-700 transition-all"><FiYoutube className="w-4 h-4" /></a>
            </div>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-4">Navegar</h4>
            <ul className="space-y-2">
              {['Catálogo', 'Trap', 'Drill', 'Boom Bap', 'Funk', 'R&B', 'Afro Beat', 'Pop', 'Reggaeton'].map((item) => (
                <li key={item}>
                  <Link href={`/beats?genre=${item.toLowerCase()}`} className="text-gray-400 hover:text-neon-purple text-sm transition-colors">{item}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-4">Suporte</h4>
            <ul className="space-y-2">
              {['FAQ', 'Termos de Uso', 'Política de Privacidade', 'Licenças', 'Contato'].map((item) => (
                <li key={item}>
                  <Link href="#" className="text-gray-400 hover:text-neon-purple text-sm transition-colors">{item}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-4">Contato</h4>
            <ul className="space-y-3">
              <li className="flex items-center gap-2 text-gray-400 text-sm">
                <FiMail className="w-4 h-4 text-neon-purple" /> contato@beatmarket.com
              </li>
              <li className="flex items-center gap-2 text-gray-400 text-sm">
                <FiMapPin className="w-4 h-4 text-neon-purple" /> São Paulo, Brasil
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 pt-8">
          <Newsletter />
        </div>

        <div className="border-t border-gray-800 mt-8 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-gray-500 text-sm">&copy; {new Date().getFullYear()} BeatMarket. Todos os direitos reservados.</p>
          <div className="flex gap-4 text-sm text-gray-500">
            <Link href="#" className="hover:text-gray-300">Termos</Link>
            <Link href="#" className="hover:text-gray-300">Privacidade</Link>
            <Link href="#" className="hover:text-gray-300">Licenças</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
