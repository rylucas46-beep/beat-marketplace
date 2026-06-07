'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';

const categories = [
  { name: 'Trap', slug: 'trap', gradient: 'from-purple-600 to-purple-900', icon: '🎵', count: '2.4k+' },
  { name: 'Drill', slug: 'drill', gradient: 'from-red-600 to-red-900', icon: '🔥', count: '1.8k+' },
  { name: 'Boom Bap', slug: 'boom-bap', gradient: 'from-amber-500 to-amber-800', icon: '🎤', count: '1.2k+' },
  { name: 'Funk', slug: 'funk', gradient: 'from-pink-500 to-pink-800', icon: '💃', count: '3.1k+' },
  { name: 'R&B', slug: 'rnb', gradient: 'from-cyan-500 to-cyan-800', icon: '🌙', count: '890+' },
  { name: 'Afro Beat', slug: 'afro-beat', gradient: 'from-emerald-500 to-emerald-800', icon: '🌍', count: '1.5k+' },
  { name: 'Pop', slug: 'pop', gradient: 'from-blue-500 to-blue-800', icon: '⭐', count: '2.1k+' },
  { name: 'Reggaeton', slug: 'reggaeton', gradient: 'from-fuchsia-500 to-fuchsia-800', icon: '🌴', count: '950+' },
];

export default function CategorySection() {
  return (
    <section className="py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          className="text-center mb-12">
          <h2 className="section-title">Explore por <span className="text-gradient">Categoria</span></h2>
          <p className="section-subtitle">Encontre o estilo perfeito para sua música</p>
        </motion.div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {categories.map((cat, i) => (
            <motion.div key={cat.slug} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }} viewport={{ once: true }}>
              <Link href={`/beats?genre=${cat.slug}`}
                className={`block p-6 rounded-2xl bg-gradient-to-br ${cat.gradient} relative overflow-hidden group cursor-pointer hover:scale-[1.02] transition-transform`}>
                <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors" />
                <div className="relative z-10">
                  <span className="text-3xl mb-2 block">{cat.icon}</span>
                  <h3 className="text-white font-bold text-lg">{cat.name}</h3>
                  <p className="text-white/60 text-sm">{cat.count} beats</p>
                </div>
                <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-white/5 rounded-full group-hover:scale-150 transition-transform duration-500" />
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
