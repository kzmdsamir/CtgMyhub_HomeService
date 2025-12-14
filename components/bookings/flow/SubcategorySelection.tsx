'use client';

import { Check } from 'lucide-react';
import { getSuggestionsForService } from '@/lib/service-suggestions';
import { getServiceImage } from '@/lib/service-images';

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

// ... imports

interface SubcategorySelectionProps {
    categoryName: string;
    variations: Service[];
    cartItems: Map<number, any>; // Using any for simplicity in props, can be refined
    onQuantityChange: (service: Service, delta: number) => void;
    onBack: () => void;
}

export default function SubcategorySelection({
    categoryName,
    variations,
    cartItems,
    onQuantityChange,
    onBack
}: SubcategorySelectionProps) {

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

            <div className="grid grid-cols-1 gap-4">
                {variations.map((service) => {
                    // Get dynamic image
                    const nameToMatch = service.description || service.serviceName;
                    const imageUrl = getServiceImage(nameToMatch) || getServiceImage(categoryName);

                    const cartItem = cartItems.get(service.id);
                    const quantity = cartItem ? cartItem.quantity : 0;
                    const isSelected = quantity > 0;

                    return (
                        <div
                            key={service.id}
                            className={`
                                flex flex-col md:flex-row md:items-center gap-4 p-4 rounded-xl border transition-all relative overflow-hidden group
                                ${isSelected
                                    ? 'bg-brand-primary/5 border-brand-primary ring-1 ring-brand-primary/20 shadow-md'
                                    : 'bg-white border-gray-200 hover:border-brand-primary/50 hover:shadow-md'
                                }
                            `}
                        >
                            {/* Image Container */}
                            <div className="flex items-center gap-4 flex-1">
                                <div className={`
                                    w-20 h-20 rounded-lg shrink-0 overflow-hidden relative bg-gray-100
                                    ${isSelected ? 'ring-2 ring-brand-primary/20' : ''}
                                `}>
                                    {imageUrl ? (
                                        <img
                                            src={imageUrl}
                                            alt={nameToMatch}
                                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                                        />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-2xl">
                                            {service.serviceName.includes('Clean') ? '🧹' : '🛠️'}
                                        </div>
                                    )}
                                </div>

                                <div className="flex-1 min-w-0">
                                    <h4 className={`font-semibold text-lg ${isSelected ? 'text-brand-primary' : 'text-gray-900'}`}>
                                        {service.description || service.serviceName}
                                    </h4>
                                    <p className="text-sm text-gray-500 mt-1">
                                        Est. ৳{service.pricePerHour} • Min {service.minHours}
                                    </p>
                                </div>
                            </div>

                            {/* Quantity Control or Add Button - MOBILE: Full width, DESKTOP: Auto width */}
                            <div className="mt-2 md:mt-0 flex items-center justify-end">
                                {isSelected ? (
                                    <div className="flex items-center gap-3 bg-white border border-gray-200 rounded-lg p-1 shadow-sm">
                                        <button
                                            onClick={() => onQuantityChange(service, -1)}
                                            className="w-8 h-8 flex items-center justify-center rounded-md hover:bg-gray-100 text-gray-600 font-bold"
                                        >
                                            −
                                        </button>
                                        <div className="flex flex-col items-center px-2 min-w-[3rem]">
                                            <span className="font-bold text-gray-900 text-lg">{quantity}</span>
                                            <span className="text-[10px] text-gray-500 -mt-1 uppercase tracking-wide">
                                                {categoryName.includes('Clean') ? 'Rooms' : 'Qty'}
                                            </span>
                                        </div>
                                        <button
                                            onClick={() => onQuantityChange(service, 1)}
                                            className="w-8 h-8 flex items-center justify-center rounded-md bg-[#003B30] text-white hover:bg-[#002f26]"
                                        >
                                            +
                                        </button>
                                    </div>
                                ) : (
                                    <button
                                        onClick={() => onQuantityChange(service, 1)}
                                        className="px-6 py-2.5 bg-[#003B30] text-white font-semibold rounded-lg hover:bg-[#002f26] transition-colors shadow-sm active:transform active:scale-95"
                                    >
                                        ADD +
                                    </button>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
