'use client';

import { Check } from 'lucide-react';
import { getSuggestionsForService } from '@/lib/service-suggestions';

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

                // Get icon from library based on service name
                const suggestions = getSuggestionsForService(service.serviceName);
                const Icon = suggestions[0]?.icon;

                return (
                    <div
                        key={service.id}
                        onClick={() => onSelect(service.id)}
                        className={`
              relative p-4 rounded-xl border-2 cursor-pointer transition-all duration-300 group
              ${isSelected
                                ? 'border-[#003B30] bg-[#003B30]/5 shadow-md'
                                : 'border-gray-100 hover:border-[#003B30]/30 hover:shadow-lg bg-white'
                            }
            `}
                    >
                        {/* Selection Checkmark */}
                        {isSelected && (
                            <div className="absolute top-3 right-3 w-6 h-6 bg-[#003B30] rounded-full flex items-center justify-center text-white animate-fade-in">
                                <Check className="w-3.5 h-3.5" />
                            </div>
                        )}

                        {/* Icon/Image Placeholder */}
                        <div className={`
              w-12 h-12 rounded-lg mb-4 flex items-center justify-center text-2xl transition-colors
              ${isSelected ? 'bg-[#003B30] text-white' : 'bg-gray-100 text-[#003B30] group-hover:bg-[#003B30]/10'}
            `}>
                            {Icon ? <Icon className="w-6 h-6" /> : (
                                <span>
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
