'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import ProviderCard from '@/components/providers/ProviderCard';
import SearchBar from '@/components/shared/SearchBar';

interface Provider {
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
  distance?: number;
  pricePerHour?: number;
  services?: string[];
  profilePicture?: string;
}

export default function SearchPage() {
  const searchParams = useSearchParams();
  const [providers, setProviders] = useState<Provider[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const service = searchParams.get('service');
  const lat = searchParams.get('lat');
  const lng = searchParams.get('lng');
  const area = searchParams.get('area');

  useEffect(() => {
    if (service) {
      fetchProviders();
    }
  }, [service, lat, lng]);

  const fetchProviders = async () => {
    if (!service) return;

    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams();
      params.append('service', service);
      if (lat) params.append('lat', lat);
      if (lng) params.append('lng', lng);
      if (area) params.append('area', area);
      params.append('radius', '10');

      const response = await fetch(`/api/providers?${params}`);

      if (!response.ok) {
        throw new Error('Failed to fetch providers');
      }

      const data = await response.json();
      setProviders(data.providers || []);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Section */}
      <div className="bg-brand-primary pb-20 pt-8 px-4">
        <div className="container mx-auto">
          <h1 className="text-3xl font-bold text-white text-center mb-8">
            সেরা প্রোভাইডার খুঁজুন
          </h1>
          <SearchBar />
        </div>
      </div>

      <div className="container mx-auto px-4 -mt-12 pb-12">
        {loading && (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-primary mb-4"></div>
            <p className="text-gray-500 font-medium">প্রোভাইডার খোঁজা হচ্ছে...</p>
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 px-6 py-4 rounded-xl text-center shadow-sm my-8">
            {error}
          </div>
        )}

        {!loading && !error && providers.length === 0 && service && (
          <div className="bg-white rounded-2xl shadow-sm p-12 text-center border border-gray-100 my-8">
            <div className="text-6xl mb-4">🔍</div>
            <h3 className="text-xl font-bold text-gray-800 mb-2">কোনো প্রোভাইডার পাওয়া যায়নি</h3>
            <p className="text-gray-500">
              আপনার সার্চ ক্রাইটেরিয়া পরিবর্তন করে আবার চেষ্টা করুন।
            </p>
          </div>
        )}

        {!loading && !error && providers.length > 0 && (
          <div className="animate-fade-in mt-8">
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 mb-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-gray-800">
                    {area ? `${area} এলাকায়` : 'সেরা'} {providers.length} জন প্রোভাইডার
                  </h2>
                  <p className="text-gray-500 text-sm mt-1">
                    {area ? 'দূরত্ব এবং রেটিং অনুযায়ী সাজানো' : 'রেটিং অনুযায়ী সেরা ১০ জন'}
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {providers.map((provider) => (
                <ProviderCard
                  key={provider.id}
                  id={provider.id}
                  name={provider.name}
                  rating={provider.rating}
                  jobsDone={provider.jobsDone}
                  pricePerHour={provider.pricePerHour}
                  distance={provider.distance}
                  isVerified={provider.isVerified}
                  services={provider.services}
                />
              ))}
            </div>
          </div>
        )}

        {!service && !loading && (
          <div className="bg-white rounded-2xl shadow-sm p-12 text-center border border-gray-100 my-8">
            <div className="text-6xl mb-4">👋</div>
            <h3 className="text-xl font-bold text-gray-800 mb-2">স্বাগতম!</h3>
            <p className="text-gray-500">
              উপরে সার্চ বার ব্যবহার করে আপনার প্রয়োজনীয় সেবা এবং এলাকা নির্বাচন করুন।
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
