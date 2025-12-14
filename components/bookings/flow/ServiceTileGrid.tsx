'use client';

import { Check } from 'lucide-react';
import { getSuggestionsForService } from '@/lib/service-suggestions';
import { getServiceImage } from '@/lib/service-images';

// Updated interface to handle the Grouped object from BookingFlow
interface GroupedService {
    id: number; // This is the serviceId (Parent Category ID)
    serviceId: number;
    serviceName: string;
    category: string;
    description?: string; // Optional on the category level
    variations: any[];
}

interface ServiceTileGridProps {
    services: GroupedService[];
    selectedServiceId: number | null;
    onSelect: (id: number) => void;
}

export default function ServiceTileGrid({ services, selectedServiceId, onSelect }: ServiceTileGridProps) {
    return (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {services.map((service) => {
                const isSelected = selectedServiceId === service.id;

                // Get dynamic image
                const imageUrl = getServiceImage(service.serviceName);

                return (
                    <div
                        key={service.id}
                        onClick={() => onSelect(service.id)}
                        className={`
              relative p-4 rounded-xl border-2 cursor-pointer transition-all duration-300 group overflow-hidden
              ${isSelected
                                ? 'border-[#003B30] bg-[#003B30]/5 shadow-md'
                                : 'border-gray-100 hover:border-[#003B30]/30 hover:shadow-lg bg-white'
                            }
            `}
                    >
                        {/* Selection Checkmark */}
                        {isSelected && (
                            <div className="absolute top-3 right-3 w-6 h-6 bg-[#003B30] rounded-full flex items-center justify-center text-white animate-fade-in z-10">
                                <Check className="w-3.5 h-3.5" />
                            </div>
                        )}

                        {/* Image/Icon Display */}
                        <div className={`
              w-full aspect-video rounded-lg mb-3 flex items-center justify-center overflow-hidden relative bg-gray-50
              ${isSelected ? 'ring-2 ring-[#003B30]/10' : ''}
            `}>
                            {imageUrl ? (
                                <img
                                    src={imageUrl}
                                    alt={service.serviceName}
                                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                                />
                            ) : (
                                <span className="text-3xl">
                                    {service.serviceName.includes('Clean') ? '🧹' :
                                        service.serviceName.includes('AC') ? '❄️' :
                                            service.serviceName.includes('Electric') ? '⚡' :
                                                service.serviceName.includes('Plumb') ? '🚰' : '🛠️'}
                                </span>
                            )}
                        </div>

                        <h3 className={`font-bold text-sm mb-1 ${isSelected ? 'text-[#003B30]' : 'text-gray-800'}`}>
                            {service.serviceName}
                        </h3>

                        <p className="text-xs text-gray-500 mb-2 line-clamp-2">
                            {service.variations.length} service options available
                        </p>
                    </div>
                );
            })}
        </div>
    );
}
