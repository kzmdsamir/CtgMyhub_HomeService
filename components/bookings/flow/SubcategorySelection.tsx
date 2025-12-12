'use client';

import { Check } from 'lucide-react';
import { getSuggestionsForService } from '@/lib/service-suggestions';

interface Service {
    id: number;
    serviceId: number;
    serviceName: string;
    category: string;
    pricePerHour: number;
    description: string | null;
    minHours: number;
    isActive: boolean;
}

interface SubcategorySelectionProps {
    categoryName: string; // The parent service name (e.g. "House Keeper")
    variations: Service[];
    selectedServiceId?: number;
    onSelect: (service: Service) => void;
    onBack: () => void;
}

export default function SubcategorySelection({
    categoryName,
    variations,
    selectedServiceId,
    onSelect,
    onBack
}: SubcategorySelectionProps) {

    // Helper to get icon for a variation
    const getIcon = (description: string) => {
        // We use the library to find a matching suggestion icon
        // Since the provider's description matches the suggestion name (mostly), this works.
        const suggestions = getSuggestionsForService(categoryName);
        const match = suggestions.find(s => s.name === description);
        return match ? match.icon : null;
    };

    return (
        <div className="animate-fade-in">
            <div className="flex items-center gap-4 mb-6">
                <button
                    onClick={onBack}
                    className="text-sm text-gray-500 hover:text-gray-900 flex items-center gap-1 transition-colors"
                >
                    ← Back
                </button>
                <h3 className="text-xl font-bold text-gray-900">Select {categoryName} Type</h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {variations.map((service) => {
                    // Fallback icon if none found
                    const Icon = getIcon(service.description || '') || getSuggestionsForService(categoryName)[0]?.icon;

                    const isSelected = selectedServiceId === service.id;

                    return (
                        <button
                            key={service.id}
                            onClick={() => onSelect(service)}
                            className={`
                    flex items-center gap-4 p-4 rounded-xl border text-left transition-all relative overflow-hidden group
                    ${isSelected
                                    ? 'bg-brand-primary/5 border-brand-primary ring-1 ring-brand-primary/20 shadow-md'
                                    : 'bg-white border-gray-200 hover:border-brand-primary/50 hover:shadow-md'
                                }
                `}
                        >
                            {/* Icon Container */}
                            <div className={`
                    w-12 h-12 rounded-full flex items-center justify-center shrink-0 transition-colors
                    ${isSelected ? 'bg-brand-primary text-white' : 'bg-brand-primary/10 text-brand-primary group-hover:bg-brand-primary group-hover:text-white'}
                `}>
                                {Icon && <Icon className="w-6 h-6" />}
                            </div>

                            <div className="flex-1">
                                <h4 className={`font-semibold text-sm ${isSelected ? 'text-brand-primary' : 'text-gray-900'}`}>
                                    {service.description || service.serviceName}
                                </h4>
                                <p className="text-xs text-gray-500 mt-1">
                                    Est. ৳{service.pricePerHour}/hr • Min {service.minHours}hr
                                </p>
                            </div>

                            {isSelected && (
                                <div className="absolute top-2 right-2 text-brand-primary animate-scale-in">
                                    <Check className="w-4 h-4" />
                                </div>
                            )}
                        </button>
                    );
                })}
            </div>
        </div>
    );
}
