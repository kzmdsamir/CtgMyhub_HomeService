'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Star, MapPin, Clock, ShieldCheck, ArrowRight, Briefcase } from 'lucide-react';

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
    <Link href={`/provider/${id}`} className="group block h-full">
      <div className="h-full bg-white rounded-2xl border border-gray-100 shadow-[0_2px_8px_rgba(0,0,0,0.04)] hover:shadow-[0_12px_24px_rgba(0,0,0,0.08)] transition-all duration-300 overflow-hidden flex flex-col hover:-translate-y-1">
        {/* Header / Cover Area */}
        <div className="relative h-28 bg-gradient-to-r from-gray-50 to-gray-100 border-b border-gray-50">
          {/* Badges - Positioned carefully to avoid overlap */}
          <div className="absolute top-3 left-3 flex flex-wrap gap-2 pr-12">
            {distance !== undefined && (
              <div className="bg-white/90 backdrop-blur-md px-2.5 py-1 rounded-full text-gray-700 text-xs font-bold shadow-sm flex items-center gap-1.5 border border-white/50">
                <MapPin className="w-3 h-3 text-brand-primary" /> {distance.toFixed(1)} km
              </div>
            )}
          </div>

          {isVerified && (
            <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-md px-2.5 py-1 rounded-full flex items-center gap-1.5 shadow-sm z-10 border border-white/50">
              <ShieldCheck className="w-3.5 h-3.5 text-green-600 fill-green-50" />
              <span className="text-[10px] uppercase font-extrabold text-green-700 tracking-wider">ভেরিফাইড</span>
            </div>
          )}
        </div>

        {/* Profile Content */}
        <div className="px-5 relative flex-1 flex flex-col">
          {/* Avatar */}
          <div className="-mt-10 mb-3 relative inline-block">
            {profilePicture ? (
              <Image
                src={profilePicture}
                alt={name}
                width={72}
                height={72}
                className="rounded-2xl border-[3px] border-white shadow-md object-cover bg-white"
              />
            ) : (
              <div className="w-[72px] h-[72px] rounded-2xl border-[3px] border-white shadow-md bg-gradient-to-br from-brand-primary to-brand-secondary flex items-center justify-center text-white text-2xl font-bold">
                {initial}
              </div>
            )}
          </div>

          {/* Info */}
          <div className="mb-4">
            <h3 className="text-lg font-bold text-gray-900 group-hover:text-brand-primary transition-colors flex items-center gap-2 leading-tight mb-1">
              {name}
            </h3>
            <p className="text-sm font-medium text-gray-500 line-clamp-1 flex items-center gap-1.5">
              <Briefcase className="w-3.5 h-3.5" />
              {services && services.length > 0 ? services.slice(0, 3).join(', ') : 'সার্ভিস প্রোভাইডার'}
            </p>
          </div>

          {/* Stats Grid - Clean & Minimal */}
          <div className="flex items-center gap-4 mb-5 border-t border-b border-gray-50 py-3">
            <div className="flex items-center gap-1.5">
              <Star className="w-4 h-4 text-orange-400 fill-orange-400" />
              <span className="text-sm font-bold text-gray-900">{rating.toFixed(1)}</span>
              <span className="text-xs text-gray-400 font-medium">({jobsDone}+ কাজ)</span>
            </div>
          </div>

          {/* Footer: Price & CTA */}
          <div className="mt-auto flex items-center justify-between">
            <div>
              {pricePerHour ? (
                <div className="flex flex-col">
                  <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-0.5">শুরু মাত্র</span>
                  <div className="text-lg font-bold text-brand-primary flex items-baseline gap-1">
                    ৳{pricePerHour}
                    <span className="text-xs font-medium text-gray-400">/ঘণ্টা</span>
                  </div>
                </div>
              ) : (
                <span className="text-xs font-bold text-gray-400 bg-gray-50 px-2 py-1 rounded">মূল্য আলোচনা সাপেক্ষে</span>
              )}
            </div>

            <div className="h-10 px-4 rounded-xl bg-gray-50 text-gray-900 font-bold text-xs group-hover:bg-brand-primary group-hover:text-white transition-all flex items-center gap-2">
              বিস্তারিত
              <ArrowRight className="w-4 h-4" />
            </div>
          </div>

          {/* Bottom spacer */}
          <div className="h-5"></div>
        </div>
      </div>
    </Link>
  );
}
