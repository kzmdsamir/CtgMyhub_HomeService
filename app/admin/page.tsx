'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';

export default function AdminDashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [stats, setStats] = useState({
    totalBookings: 0,
    pendingBookings: 0,
    totalProviders: 0,
    totalTransactions: 0,
  });
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/login');
      return;
    }
    
    if (status === 'authenticated' && (session?.user as any)?.role !== 'admin') {
      router.push('/dashboard');
      return;
    }
    
    if (status === 'authenticated') {
      fetchStats();
    }
  }, [status, router, session]);
  
  const fetchStats = async () => {
    // In a real app, you'd fetch actual stats from the API
    setStats({
      totalBookings: 0,
      pendingBookings: 0,
      totalProviders: 0,
      totalTransactions: 0,
    });
    setLoading(false);
  };
  
  if (loading || status === 'loading') {
    return (
      <div className="container mx-auto px-4 py-12 text-center">
        <div className="text-text-white">Loading...</div>
      </div>
    );
  }
  
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-4xl font-bold text-text-white mb-8">Admin Dashboard</h1>
      
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="card">
          <h3 className="text-text-white opacity-75 mb-2">Total Bookings</h3>
          <p className="text-3xl font-bold text-text-white">{stats.totalBookings}</p>
        </div>
        <div className="card">
          <h3 className="text-text-white opacity-75 mb-2">Pending Bookings</h3>
          <p className="text-3xl font-bold text-button-blue">{stats.pendingBookings}</p>
        </div>
        <div className="card">
          <h3 className="text-text-white opacity-75 mb-2">Total Providers</h3>
          <p className="text-3xl font-bold text-success-green">{stats.totalProviders}</p>
        </div>
        <div className="card">
          <h3 className="text-text-white opacity-75 mb-2">Transactions</h3>
          <p className="text-3xl font-bold text-gold-accent">{stats.totalTransactions}</p>
        </div>
      </div>
      
      {/* Admin Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card">
          <h2 className="text-2xl font-bold text-text-white mb-4">Provider Verification</h2>
          <p className="text-text-white opacity-75 mb-4">
            Review and verify new provider applications.
          </p>
          <button className="btn-primary">View Pending Providers</button>
        </div>
        
        <div className="card">
          <h2 className="text-2xl font-bold text-text-white mb-4">Dispute Resolution</h2>
          <p className="text-text-white opacity-75 mb-4">
            Manage booking disputes and refunds.
          </p>
          <button className="btn-primary">View Disputes</button>
        </div>
        
        <div className="card">
          <h2 className="text-2xl font-bold text-text-white mb-4">Transaction Monitoring</h2>
          <p className="text-text-white opacity-75 mb-4">
            Monitor all payment transactions and escrow releases.
          </p>
          <button className="btn-primary">View Transactions</button>
        </div>
        
        <div className="card">
          <h2 className="text-2xl font-bold text-text-white mb-4">Platform Analytics</h2>
          <p className="text-text-white opacity-75 mb-4">
            View platform metrics and performance data.
          </p>
          <button className="btn-primary">View Analytics</button>
        </div>
      </div>
    </div>
  );
}

