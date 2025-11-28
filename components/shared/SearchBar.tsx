'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { getAllLocations, Location } from '@/lib/chittagong-locations';
import { useToast } from '@/components/ui/Toast';

export default function SearchBar() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [serviceId, setServiceId] = useState('');
  const [services, setServices] = useState<any[]>([]);
  const [selectedArea, setSelectedArea] = useState<string>('');
  const { showToast } = useToast();
  const locations = getAllLocations();

  useEffect(() => {
    // Pre-select service from URL
    const serviceParam = searchParams.get('service');
    if (serviceParam) {
      setServiceId(serviceParam);
    }

    // Fetch services from API
    fetch('/api/services')
      .then(res => res.json())
      .then(data => setServices(data.services || []))
      .catch(err => console.error('Error fetching services:', err));
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();

    if (!serviceId) {
      showToast('অনুগ্রহ করে একটি সেবা নির্বাচন করুন', 'error');
      return;
    }

    // If area is selected, include location data
    let url = `/search?service=${serviceId}`;

    if (selectedArea) {
      const location = locations.find(l => l.area === selectedArea);
      const defaultLat = 22.3569;
      const defaultLng = 91.7832;

      url += `&area=${encodeURIComponent(selectedArea)}&district=Chittagong&division=Chittagong&lat=${location?.lat || defaultLat}&lng=${location?.lng || defaultLng}`;
    }

    router.push(url);
  };

  return (
    <form onSubmit={handleSearch} className="bg-white/90 backdrop-blur-md p-6 rounded-xl shadow-2xl max-w-4xl mx-auto border border-white/20">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
        <div className="md:col-span-1">
          <label className="block text-brand-text mb-2 font-bold text-sm uppercase tracking-wide">
            সেবা
          </label>
          <select
            value={serviceId}
            onChange={(e) => setServiceId(e.target.value)}
            className="w-full bg-brand-bg border border-gray-200 rounded-lg px-4 py-3 text-brand-text focus:outline-none focus:ring-2 focus:ring-brand-primary transition-all"
            required
          >
            <option value="">আপনার দরকারি সার্ভিস নির্বাচন করুন</option>
            {services.map((service) => (
              <option key={service.id} value={service.id}>
                {service.name}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-1">
          <label className="block text-brand-text mb-2 font-bold text-sm uppercase tracking-wide">
            এলাকা {serviceId && <span className="text-brand-primary animate-pulse ml-2">(এখানে নির্বাচন করুন)</span>}
          </label>
          <select
            value={selectedArea}
            onChange={(e) => setSelectedArea(e.target.value)}
            className={`w-full bg-brand-bg border rounded-lg px-4 py-3 text-brand-text focus:outline-none focus:ring-2 transition-all ${serviceId && !selectedArea
                ? 'border-brand-primary ring-2 ring-brand-primary/20 shadow-lg'
                : 'border-gray-200 focus:ring-brand-primary'
              }`}
            required={!serviceId} // Area is optional if just browsing top providers, but we want to encourage it
          >
            <option value="">এলাকা নির্বাচন করুন...</option>
            <optgroup label="শহর (City)">
              {locations.filter(l => l.type === 'City').map((loc) => (
                <option key={loc.area} value={loc.area}>
                  {loc.area}
                </option>
              ))}
            </optgroup>
            <optgroup label="উপজেলা (Upazila)">
              {locations.filter(l => l.type === 'Upazila').map((loc) => (
                <option key={loc.area} value={loc.area}>
                  {loc.area}
                </option>
              ))}
            </optgroup>
          </select>
        </div>

        <div className="md:col-span-1">
          <button type="submit" className="w-full bg-brand-primary hover:bg-brand-secondary text-white font-bold py-3 px-6 rounded-lg shadow-lg transform transition hover:-translate-y-1 hover:shadow-xl">
            খুঁজুন
          </button>
        </div>
      </div>
    </form>
  );
}
