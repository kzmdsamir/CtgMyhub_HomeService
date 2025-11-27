'use client';

import Link from 'next/link';
import Image from 'next/image';

interface ProviderCardProps {
  id: number;
  name: string;
  rating: number;
  jobsDone: number;
  pricePerHour?: number;
  distance?: number;
  isVerified: boolean;
  services?: string[];
  profilePicture?: string | null;
}

export default function ProviderCard({
  id,
  name,
  rating,
  jobsDone,
  pricePerHour,
  distance,
  isVerified,
  services,
  profilePicture,
}: ProviderCardProps) {
  const initial = name.charAt(0).toUpperCase();

  return (
    <div className="card hover:border-gold-accent transition-all duration-200">
      <div className="flex gap-4 mb-4">
        {/* Profile Picture or Default Avatar */}
        <div className="flex-shrink-0">
          {profilePicture ? (
            <Image
              src={profilePicture}
              alt={name}
              width={64}
              height={64}
              className="rounded-full object-cover border-2 border-gold-accent"
            />
          ) : (
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-brand-primary to-brand-secondary flex items-center justify-center border-2 border-gold-accent">
              <span className="text-2xl font-bold text-white">{initial}</span>
            </div>
          )}
        </div>

        {/* Provider Info */}
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <h3 className="text-xl font-semibold text-text-white">{name}</h3>
            {isVerified && (
              <span className="px-2 py-1 text-xs font-semibold gradient-gold text-black rounded">
                ✓ Verified
              </span>
            )}
          </div>

          <div className="flex items-center gap-4 text-sm text-text-white opacity-75 mb-3">
            <span className="flex items-center gap-1">
              ⭐ {rating.toFixed(1)} ({jobsDone} jobs)
            </span>
            {distance !== undefined && (
              <span className="flex items-center gap-1">
                📍 {distance.toFixed(1)} km away
              </span>
            )}
            {pricePerHour && (
              <span className="text-success-green font-semibold">
                ৳{pricePerHour}/hour
              </span>
            )}
          </div>

          {services && services.length > 0 && (
            <p className="text-sm text-text-white opacity-60 mb-4">
              Services: {services.slice(0, 3).join(', ')}
              {services.length > 3 && ` +${services.length - 3} more`}
            </p>
          )}
        </div>
      </div>

      <Link
        href={`/provider/${id}`}
        className="btn-primary inline-block text-center w-full"
      >
        View Profile
      </Link>
    </div>
  );
}

