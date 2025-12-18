'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import ProviderCard from '@/components/providers/ProviderCard';
import NewFilterBar from '@/components/search/NewFilterBar';
import { Search, Loader2 } from 'lucide-react';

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
    <div className="min-h-screen bg-gray-50/50">
      {/* Search Hero Section - Sticky Top */}
      <div className="sticky top-[72px] z-40 bg-white/80 backdrop-blur-md border-b border-gray-200 transition-all duration-300">
        <div className="container mx-auto px-4 py-4">
          {/* Only show title on desktop for cleaner look, or small on mobile */}
          <div className="mb-4 text-center md:hidden">
            <h1 className="text-lg font-bold text-gray-800">সার্ভিস প্রোভাইডার খুঁজুন</h1>
          </div>
          <NewFilterBar />
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Loading State */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-32 animate-fade-in">
            <Loader2 className="h-12 w-12 text-brand-primary animate-spin mb-4" />
            <p className="text-gray-500 font-medium text-lg">আপনার জন্য সেরা এক্সপার্ট খোঁজা হচ্ছে...</p>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="max-w-xl mx-auto bg-red-50 border border-red-200 text-red-600 px-6 py-6 rounded-2xl text-center shadow-sm my-12">
            <p className="font-semibold">{error}</p>
          </div>
        )}

        {/* Empty / No Results */}
        {!loading && !error && providers.length === 0 && service && (
          <div className="flex flex-col items-center justify-center py-20 text-center animate-fade-in">
            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-6">
              <Search className="w-10 h-10 text-gray-400" />
            </div>
            <h3 className="text-2xl font-bold text-gray-800 mb-2">কোনো প্রোভাইডার পাওয়া যায়নি</h3>
            <p className="text-gray-500 max-w-md mx-auto">
              আপনার সার্চ অনুযায়ী কোনো প্রোভাইডার খুঁজে পাওয়া যায়নি। দয়া করে এলাকা বা সার্ভিস পরিবর্তন করে আবার চেষ্টা করুন।
            </p>
          </div>
        )}

        {/* Results Grid */}
        {!loading && !error && providers.length > 0 && (
          <div className="animate-fade-in">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">
                  {area ? `${area} এলাকায় প্রোভাইডার` : 'সেরা রেটিং প্রাপ্ত প্রোভাইডার'}
                </h2>
                <p className="text-gray-500 mt-1">
                  {providers.length} জন ভেরিফাইড এক্সপার্ট কাজ করার জন্য প্রস্তুত
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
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
                  profilePicture={provider.profilePicture}
                />
              ))}
            </div>
          </div>
        )}

        {/* Initial Welcome State (No Service Selected) */}
        {!service && !loading && (
          <div className="flex flex-col items-center justify-center py-32 text-center animate-fade-in">
            <div className="relative">
              <div className="absolute inset-0 bg-brand-primary/20 blur-3xl rounded-full" />
              <h2 className="relative text-3xl md:text-5xl font-bold text-gray-900 mb-6 tracking-tight leading-tight">
                আপনার বাসার কাজের জন্য সেরা <br className="hidden md:block" />
                <span className="text-brand-primary">এক্সপার্ট</span> খুঁজে নিন
              </h2>
            </div>
            <p className="text-lg md:text-xl text-gray-500 max-w-2xl mx-auto leading-relaxed">
              উপরের ফিল্টার বার থেকে সার্ভিস এবং এলাকা নির্বাচন করে খুব সহজেই ভেরিফাইড প্রফেশনাল খুঁজে নিন।
            </p>

          </div>
        )}
      </div>
    </div>
  );
}
