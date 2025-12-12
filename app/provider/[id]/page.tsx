'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import BookingFlow from '@/components/bookings/flow/BookingFlow';

interface ProviderData {
  provider: {
    id: number;
    userId: number;
    name: string;
    description?: string;
    rating: number;
    jobsDone: number;
    lat?: number;
    lng?: number;
    address?: string;
    isVerified: boolean;
    createdAt: string;
    profilePicture?: string;
    coverImage?: string;
  };
  services: Array<{
    id: number;
    serviceId: number;
    serviceName: string;
    category?: string;
    pricePerHour: number;
    description?: string;
    minHours: number;
  }>;
}

export default function ProviderPage() {
  const params = useParams();
  const providerId = params.id as string;
  const [data, setData] = useState<ProviderData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchProvider();
  }, [providerId]);

  const fetchProvider = async () => {
    try {
      const response = await fetch(`/api/providers/${providerId}`);

      if (!response.ok) {
        throw new Error('Failed to fetch provider');
      }

      const result = await response.json();
      setData(result);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#003B30]"></div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center p-8">
          <div className="text-6xl mb-4">😕</div>
          <h2 className="text-xl font-bold text-gray-800 mb-2">Provider Not Found</h2>
          <p className="text-gray-500">{error || 'Please try again later'}</p>
        </div>
      </div>
    );
  }

  return <BookingFlow provider={data.provider} services={data.services} />;
}
