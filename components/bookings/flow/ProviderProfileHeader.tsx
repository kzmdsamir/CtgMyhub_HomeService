'use client';

import Image from 'next/image';
import { Star, ShieldCheck, MapPin, Clock, CalendarDays, CheckCircle2 } from 'lucide-react';

interface ProviderProfileHeaderProps {
    provider: {
        id: number;
        name: string;
        description?: string;
        rating: number;
        jobsDone: number;
        isVerified: boolean | number;
        profilePicture?: string;
        address?: string;
        createdAt: string;
    };
}

export default function ProviderProfileHeader({ provider }: ProviderProfileHeaderProps) {
    const formattedDate = new Date(provider.createdAt).toLocaleDateString('en-US', {
        month: 'long',
        year: 'numeric'
    });

    const isVerified = Boolean(provider.isVerified); // Fix: Ensure boolean to prevent "0" rendering

    const getInitials = (name: string) => {
        return name
            .split(' ')
            .map(n => n[0])
            .join('')
            .toUpperCase()
            .slice(0, 2);
    };

    return (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8 mb-8 animate-fade-in relative overflow-hidden group">
            {/* Background Decoration */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-brand-primary/5 to-transparent rounded-bl-full -z-0 opacity-50 pointer-events-none" />

            <div className="flex flex-col md:flex-row gap-8 items-start relative z-10">
                {/* Avatar Section */}
                <div className="relative flex-shrink-0">
                    <div className="w-24 h-24 md:w-32 md:h-32 rounded-full overflow-hidden border-4 border-white shadow-lg relative z-10 ring-1 ring-gray-100">
                        {provider.profilePicture ? (
                            <Image
                                src={provider.profilePicture}
                                alt={provider.name}
                                fill
                                className="object-cover"
                            />
                        ) : (
                            <div className="w-full h-full bg-gradient-to-br from-brand-primary to-brand-secondary flex items-center justify-center text-white text-3xl md:text-4xl font-bold">
                                {getInitials(provider.name)}
                            </div>
                        )}
                    </div>
                    {isVerified && (
                        <div className="absolute bottom-1 right-1 z-20 bg-white rounded-full p-1.5 shadow-md border border-gray-100" title="Verified Provider">
                            <ShieldCheck className="w-6 h-6 text-blue-500 fill-blue-50" />
                        </div>
                    )}
                </div>

                {/* Info Section */}
                <div className="flex-1 min-w-0 space-y-4 pt-2">
                    {/* Name & Badges */}
                    <div className="flex flex-col gap-2">
                        <div className="flex flex-wrap items-center gap-3">
                            <h1 className="text-3xl font-bold text-gray-900 truncate tracking-tight">
                                {provider.name}
                            </h1>
                            {isVerified && (
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-green-50 text-green-700 border border-green-200 uppercase tracking-wider">
                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                    Verified Pro
                                </span>
                            )}
                        </div>

                        <div className="flex items-center gap-4 text-sm text-gray-500">
                            <div className="flex items-center gap-1.5">
                                <CalendarDays className="w-4 h-4 text-gray-400" />
                                <span>Member since {formattedDate}</span>
                            </div>
                            {provider.address && (
                                <div className="flex items-center gap-1.5 hidden md:flex">
                                    <span className="w-1 h-1 bg-gray-300 rounded-full" />
                                    <MapPin className="w-4 h-4 text-gray-400" />
                                    <span className="truncate max-w-[250px]">{provider.address}</span>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Stats Grid */}
                    <div className="flex flex-wrap gap-4 mt-6">
                        <div className="flex items-center gap-3 px-4 py-3 bg-gray-50 rounded-xl border border-gray-100 hover:border-gray-200 transition-colors">
                            <div className="bg-yellow-100 p-2 rounded-lg">
                                <Star className="w-5 h-5 text-yellow-600 fill-yellow-600" />
                            </div>
                            <div>
                                <div className="flex items-baseline gap-1">
                                    <span className="text-lg font-bold text-gray-900">{provider.rating.toFixed(1)}</span>
                                    <span className="text-sm text-gray-500">/5.0</span>
                                </div>
                                <div className="text-xs text-gray-500 font-medium">Rating</div>
                            </div>
                        </div>

                        <div className="flex items-center gap-3 px-4 py-3 bg-gray-50 rounded-xl border border-gray-100 hover:border-gray-200 transition-colors">
                            <div className="bg-brand-primary/10 p-2 rounded-lg">
                                <Clock className="w-5 h-5 text-brand-primary" />
                            </div>
                            <div>
                                <div className="text-lg font-bold text-gray-900">{provider.jobsDone}</div>
                                <div className="text-xs text-gray-500 font-medium">Jobs Completed</div>
                            </div>
                        </div>
                    </div>

                    {/* Bio / Description */}
                    {provider.description && (
                        <div className="mt-4 pt-4 border-t border-gray-100">
                            <p className="text-gray-600 text-sm leading-relaxed max-w-4xl">
                                {provider.description}
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
