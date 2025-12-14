'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import DashboardHeader from '@/components/dashboard/DashboardHeader';
import StatsGrid from '@/components/dashboard/StatsGrid';
import ActivityChart from '@/components/dashboard/ActivityChart';
import StatusDistribution from '@/components/dashboard/StatusDistribution';
import RecentBookingsList from '@/components/dashboard/RecentBookingsList';
import { UnreadMessagesProvider } from '@/contexts/UnreadMessagesContext';

interface Booking {
  id: number;
  serviceName: string;
  providerName: string;
  date: string;
  hours: number;
  totalAmount: number;
  status: string;
  createdAt: string;
}

export default function Dashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/login');
      return;
    }

    if (status === 'authenticated') {
      fetchBookings();
    }
  }, [status, router]);

  const fetchBookings = async () => {
    try {
      const response = await fetch('/api/bookings');

      if (!response.ok) {
        throw new Error('Failed to fetch bookings');
      }

      const data = await response.json();
      setBookings(data.bookings || []);
    } catch (error) {
      console.error('Error fetching bookings:', error);
    } finally {
      setLoading(false);
    }
  };

  if (status === 'loading' || loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  const userRole = (session?.user as any)?.role || 'consumer';

  // Calculate mock stats from real bookings (or use real stats if available later)
  const stats = {
    totalBookings: bookings.length,
    activeBookings: bookings.filter(b => ['pending', 'confirmed', 'in_progress'].includes(b.status)).length,
    completedBookings: bookings.filter(b => b.status === 'completed').length,
    totalSpent: bookings.reduce((acc, curr) => acc + (Number(curr.totalAmount) || 0), 0),
  };

  // Transform bookings for the list component
  const recentBookings = bookings.slice(0, 5).map(b => ({
    id: b.id,
    serviceName: b.serviceName,
    providerName: b.providerName,
    date: b.date,
    amount: b.totalAmount,
    status: b.status
  }));

  return (
    <UnreadMessagesProvider>
      <div className="space-y-6">
        <DashboardHeader
          title={userRole === 'provider' ? 'Provider Dashboard' : 'My Dashboard'}
          subtitle={`Welcome back, ${session?.user?.name || 'User'}`}
          role={userRole}
        />

        <StatsGrid stats={stats} role={userRole} />

        {userRole === 'provider' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <ActivityChart bookings={bookings} />
            </div>
            <div>
              <StatusDistribution stats={{
                pending: bookings.filter(b => ['pending', 'requested'].includes(b.status)).length,
                confirmed: bookings.filter(b => ['confirmed', 'accepted', 'in_progress'].includes(b.status)).length,
                completed: bookings.filter(b => b.status === 'completed').length,
                cancelled: bookings.filter(b => ['cancelled', 'rejected'].includes(b.status)).length
              }} />
            </div>
          </div>
        )}

        <RecentBookingsList bookings={recentBookings} role={userRole} />
      </div>
    </UnreadMessagesProvider>
  );
}

