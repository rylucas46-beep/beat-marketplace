'use client';

import { useState, useEffect } from 'react';
import HeroBanner from '@/components/HeroBanner';
import BeatGrid from '@/components/BeatGrid';
import CategorySection from '@/components/CategorySection';
import { beatsAPI } from '@/lib/api';

export default function HomePage() {
  const [featured, setFeatured] = useState([]);
  const [recent, setRecent] = useState([]);
  const [top, setTop] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [featuredRes, recentRes, topRes] = await Promise.all([
          beatsAPI.getFeatured(),
          beatsAPI.getRecent(),
          beatsAPI.getTop(),
        ]);
        setFeatured(featuredRes.data.beats);
        setRecent(recentRes.data.beats);
        setTop(topRes.data.beats);
      } catch (e) {
        console.error('Home load error:', e);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  return (
    <div>
      <HeroBanner />

      <CategorySection />

      <BeatGrid
        beats={featured}
        title="Em Destaque"
        subtitle="Os beats mais populares selecionados para você"
        loading={loading && featured.length === 0}
      />

      <BeatGrid
        beats={recent}
        title="Lançamentos Recentes"
        subtitle="Novos beats adicionados ao catálogo"
      />

      <section className="py-16 bg-gradient-to-b from-dark-500 to-dark-400">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="card p-12 md:p-16 neon-border">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              Pronto para criar seu <span className="text-gradient">próximo hit</span>?
            </h2>
            <p className="text-gray-400 text-lg max-w-2xl mx-auto mb-8">
              Milhares de produtores já estão vendendo seus beats na BeatMarket. Junte-se à plataforma que mais cresce no Brasil.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <a href="/register" className="btn-primary text-lg px-10 py-4">
                Começar Agora
              </a>
              <a href="/beats" className="btn-secondary text-lg px-10 py-4">
                Explorar Catálogo
              </a>
            </div>
          </div>
        </div>
      </section>

      <BeatGrid
        beats={top}
        title="Mais Vendidos"
        subtitle="Os beats que estão fazendo sucesso"
      />
    </div>
  );
}
