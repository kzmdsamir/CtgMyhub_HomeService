'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { X, MapPin } from 'lucide-react';
import LocationSelector from '@/components/shared/LocationSelector';

const checkoutSchema = z.object({
    customerName: z.string().min(2, 'Name is required'),
    customerMobile: z.string().min(11, 'Valid phone number required'),
    address: z.string().min(5, 'Valid address is required'),
    area: z.string().min(2, 'Area is required'),
});

interface CheckoutModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmitOrder: (data: any) => Promise<void>;
    serviceName: string;
    totalAmount: number;
    initialData?: {
        name?: string;
        email?: string;
    };
}

export default function CheckoutModal({
    isOpen,
    onClose,
    onSubmitOrder,
    serviceName,
    totalAmount,
    initialData
}: CheckoutModalProps) {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [selectedLocation, setSelectedLocation] = useState<any>(null);

    const {
        register,
        handleSubmit,
        setValue,
        formState: { errors },
    } = useForm({
        resolver: zodResolver(checkoutSchema),
        defaultValues: {
            customerName: initialData?.name || '',
            customerMobile: '', // Can't easily prefill unless we have it in session
            address: '',
            area: '',
        },
    });

    const handleFormSubmit = async (data: any) => {
        setIsSubmitting(true);
        try {
            await onSubmitOrder({
                ...data,
                location: selectedLocation
            });
        } catch (error) {
            console.error(error);
        } finally {
            setIsSubmitting(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
            <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl animate-slide-up">

                {/* Header */}
                <div className="flex justify-between items-center p-6 border-b border-gray-100 sticky top-0 bg-white z-10">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-900">Checkout</h2>
                        <p className="text-sm text-gray-500">Complete your booking for <span className="font-semibold text-[#003B30]">{serviceName}</span></p>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                    >
                        <X className="w-6 h-6 text-gray-500" />
                    </button>
                </div>

                <form onSubmit={handleSubmit(handleFormSubmit)} className="p-6 space-y-6">

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
                            <input
                                {...register('customerName')}
                                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-[#003B30] focus:ring-2 focus:ring-[#003B30]/20 outline-none transition-all"
                                placeholder="Enter your name"
                            />
                            {errors.customerName && <p className="text-red-500 text-xs mt-1">{errors.customerName.message as string}</p>}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number</label>
                            <input
                                {...register('customerMobile')}
                                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-[#003B30] focus:ring-2 focus:ring-[#003B30]/20 outline-none transition-all"
                                placeholder="017XXXXXXXX"
                                type="tel"
                            />
                            {errors.customerMobile && <p className="text-red-500 text-xs mt-1">{errors.customerMobile.message as string}</p>}
                        </div>
                    </div>

                    <div className="p-4 bg-gray-50 rounded-xl space-y-4">
                        <div className="flex items-center gap-2 text-[#003B30] font-semibold">
                            <MapPin className="w-5 h-5" />
                            <h3>Service Address</h3>
                        </div>

                        <LocationSelector
                            onLocationChange={(loc) => {
                                setSelectedLocation(loc);
                                if (loc) setValue('area', loc.area);
                            }}
                            className="w-full"
                        />
                        {errors.area && <p className="text-red-500 text-xs">{errors.area.message as string}</p>}

                        <textarea
                            {...register('address')}
                            rows={2}
                            placeholder="House No, Road No, Flat No, Landmark..."
                            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-[#003B30] focus:ring-2 focus:ring-[#003B30]/20 outline-none transition-all resize-none"
                        />
                        {errors.address && <p className="text-red-500 text-xs mt-1">{errors.address.message as string}</p>}
                    </div>

                    <div className="border-t border-gray-100 pt-6">
                        <div className="flex justify-between items-center mb-6">
                            <span className="text-lg text-gray-600">Total Payable</span>
                            <span className="text-3xl font-bold text-[#003B30]">৳{totalAmount}</span>
                        </div>

                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="w-full bg-[#003B30] text-white py-4 rounded-xl font-bold text-lg hover:bg-[#002f26] transition-colors disabled:opacity-70 disabled:cursor-not-allowed flex justify-center items-center gap-2"
                        >
                            {isSubmitting ? (
                                <>
                                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    Processing...
                                </>
                            ) : 'Confirm Booking'}
                        </button>
                        <p className="text-center text-xs text-gray-400 mt-4">By clicking Confirm, you agree to our Terms of Service</p>
                    </div>

                </form>
            </div>
        </div>
    );
}
