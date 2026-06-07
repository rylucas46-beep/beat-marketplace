'use client';

import { motion } from 'framer-motion';
import BeatCard from './BeatCard';
import LoadingSpinner from './LoadingSpinner';

export default function BeatGrid({ beats, title, subtitle, loading = false }) {
  if (loading) {
    return (
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <LoadingSpinner />
        </div>
      </section>
    );
  }

  if (!beats || beats.length === 0) return null;

  return (
    <section className="py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {(title || subtitle) && (
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            className="mb-10">
            {title && <h2 className="section-title">{title}</h2>}
            {subtitle && <p className="section-subtitle">{subtitle}</p>}
          </motion.div>
        )}

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          {beats.map((beat, i) => (
            <BeatCard key={beat.id} beat={beat} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
