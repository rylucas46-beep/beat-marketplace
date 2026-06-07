'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { beatsAPI } from '@/lib/api';
import BeatDetails from '@/components/BeatDetails';
import LoadingSpinner from '@/components/LoadingSpinner';

export default function BeatDetailPage() {
  const params = useParams();
  const [data, setData] = useState(null);
  const [licenses, setLicenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const [beatRes, licensesRes] = await Promise.all([
          beatsAPI.getById(params.id),
          beatsAPI.getLicenses(),
        ]);
        setData(beatRes.data);
        setLicenses(licensesRes.data.licenses);
      } catch (e) {
        setError('Beat não encontrado');
      } finally {
        setLoading(false);
      }
    };
    if (params.id) load();
  }, [params.id]);

  if (loading) return <div className="pt-24"><LoadingSpinner /></div>;
  if (error || !data) return (
    <div className="pt-24 min-h-screen flex items-center justify-center">
      <div className="text-center">
        <p className="text-gray-400 text-lg">{error || 'Beat não encontrado'}</p>
        <a href="/beats" className="btn-primary mt-4 inline-block">Voltar ao Catálogo</a>
      </div>
    </div>
  );

  return (
    <div className="pt-20 min-h-screen">
      <BeatDetails beat={data.beat} reviews={data.reviews} isFavorited={data.isFavorited} licenses={licenses} />
    </div>
  );
}
