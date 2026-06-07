'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import AdminDashboard from '@/components/AdminDashboard';
import LoadingSpinner from '@/components/LoadingSpinner';

export default function AdminPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && (!user || user.role !== 'admin')) {
      router.push('/login');
    }
  }, [user, loading, router]);

  if (loading || !user) return <div className="pt-24"><LoadingSpinner /></div>;
  if (user.role !== 'admin') return null;

  return (
    <div className="pt-20 min-h-screen">
      <AdminDashboard />
    </div>
  );
}
