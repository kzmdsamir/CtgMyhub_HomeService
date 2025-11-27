'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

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
      <div className="container mx-auto px-4 py-12 text-center">
        <div className="text-text-white">Loading...</div>
      </div>
    );
  }
  
  const userRole = (session?.user as any)?.role;
  
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-4xl font-bold text-text-white mb-8">
        {userRole === 'provider' ? 'Provider Dashboard' : 'My Bookings'}
      </h1>
      
      {bookings.length === 0 ? (
        <div className="card text-center py-12">
          <p className="text-text-white opacity-75 mb-4">No bookings found.</p>
          {userRole === 'consumer' && (
            <Link href="/search" className="btn-primary inline-block">
              Find a Provider
            </Link>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {bookings.map((booking) => (
            <Link
              key={booking.id}
              href={`/booking/${booking.id}`}
              className="card hover:border-gold-accent transition-all cursor-pointer"
            >
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-xl font-semibold text-text-white mb-2">
                    {booking.serviceName}
                  </h3>
                  <p className="text-text-white opacity-75 text-sm">
                    {userRole === 'consumer' ? 'Provider' : 'Customer'}: {booking.providerName}
                  </p>
                </div>
                <span className={`px-3 py-1 rounded text-xs font-semibold ${
                  booking.status === 'completed' ? 'bg-success-green/20 text-success-green' :
                  booking.status === 'cancelled' ? 'bg-error-red/20 text-error-red' :
                  booking.status === 'in_progress' ? 'bg-button-blue/20 text-button-blue' :
                  'bg-divider-gray text-text-white'
                }`}>
                  {booking.status.replace('_', ' ').toUpperCase()}
                </span>
              </div>
              
              <div className="space-y-1 text-sm text-text-white opacity-75">
                <p>Date: {new Date(booking.date).toLocaleDateString()}</p>
                <p>Hours: {booking.hours}</p>
                <p className="text-success-green font-semibold">৳{booking.totalAmount}</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

