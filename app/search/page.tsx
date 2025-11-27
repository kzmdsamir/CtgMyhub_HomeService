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
}

export default function SearchPage() {
  const searchParams = useSearchParams();
  const [providers, setProviders] = useState<Provider[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const service = searchParams.get('service');
  const lat = searchParams.get('lat');
  const lng = searchParams.get('lng');
  
  useEffect(() => {
    if (service && lat && lng) {
      fetchProviders();
    }
  }, [service, lat, lng]);
  
  const fetchProviders = async () => {
    if (!service || !lat || !lng) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const params = new URLSearchParams({
        service,
        lat,
        lng,
        radius: '10',
      });
      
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
    <div className="container mx-auto px-4 py-4 md:py-8">
      <div className="mb-4 md:mb-8">
        <SearchBar />
      </div>
      
      {loading && (
        <div className="text-center py-12">
          <div className="text-text-white">Loading providers...</div>
        </div>
      )}
      
      {error && (
        <div className="card bg-error-red/20 border-error-red text-error-red text-center py-4">
          {error}
        </div>
      )}
      
      {!loading && !error && providers.length === 0 && service && (
        <div className="card text-center py-12">
          <p className="text-text-white opacity-75">
            No providers found for your search criteria. Try adjusting your location or service type.
          </p>
        </div>
      )}
      
      {!loading && !error && providers.length > 0 && (
        <>
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-text-white">
              Found {providers.length} provider{providers.length !== 1 ? 's' : ''}
            </h2>
            <p className="text-text-white opacity-60 mt-1">
              Sorted by rating and distance
            </p>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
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
        </>
      )}
      
      {!service && !lat && !lng && (
        <div className="card text-center py-12">
          <p className="text-text-white opacity-75">
            Use the search bar above to find providers in your area.
          </p>
        </div>
      )}
    </div>
  );
}

