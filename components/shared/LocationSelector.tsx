'use client';

import { useState, useEffect } from 'react';
import { getAllLocations } from '@/lib/chittagong-locations';

interface LocationSelectorProps {
  onLocationChange: (location: any) => void;
  selectedArea?: string;
  className?: string;
}

export default function LocationSelector({ onLocationChange, selectedArea, className = '' }: LocationSelectorProps) {
  const [selectedAreaState, setSelectedAreaState] = useState<string>(selectedArea || '');
  const locations = getAllLocations();

  useEffect(() => {
    // If an area is pre-selected, set the location
    if (selectedArea) {
      const location = locations.find(l => l.area === selectedArea);
      if (location) {
        // Create location object compatible with database structure
        onLocationChange({
          division: 'Chittagong',
          district: 'Chittagong',
          area: location.area,
          lat: location.lat || 22.3569,
          lng: location.lng || 91.7832,
        });
      }
    }
  }, [selectedArea]);

  const handleAreaChange = (area: string) => {
    setSelectedAreaState(area);
    const location = locations.find(l => l.area === area);

    if (location) {
      // Create location object compatible with database structure
      onLocationChange({
        division: 'Chittagong',
        district: 'Chittagong',
        area: location.area,
        lat: location.lat || 22.3569,
        lng: location.lng || 91.7832,
      });
    } else {
      onLocationChange(null);
    }
  };

  return (
    <div className={`space-y-4 ${className}`}>
      <div>
        <label className="block text-text-white mb-2 font-medium">
          এলাকা (Area) *
        </label>
        <select
          value={selectedAreaState}
          onChange={(e) => handleAreaChange(e.target.value)}
          className="input"
          required
        >
          <option value="">এলাকা নির্বাচন করুন</option>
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
        <p className="text-xs text-gray-500 mt-1">
          * আপনি যে এলাকায় সেবা প্রদান করেন সেটি নির্বাচন করুন
        </p>
      </div>
    </div>
  );
}
