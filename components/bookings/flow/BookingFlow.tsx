'use client';

import { useState, useMemo } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useToast } from '@/components/ui/Toast';
import ServiceTileGrid from './ServiceTileGrid';
import ServiceParameters from './ServiceParameters';
import CartSummary from './CartSummary';
import CheckoutModal from './CheckoutModal';
import SubcategorySelection from './SubcategorySelection';
import { ChevronRight } from 'lucide-react';

interface BookingFlowProps {
    provider: any;
    services: any[];
}

export default function BookingFlow({ provider, services }: BookingFlowProps) {
    const router = useRouter();
    const { data: session } = useSession();
    const { showToast } = useToast();

    // Grouping Logic: Get unique categories
    const groupedServices = useMemo(() => {
        const groups = new Map();
        services.forEach(s => {
            if (!groups.has(s.serviceId)) {
                groups.set(s.serviceId, {
                    id: s.serviceId,
                    serviceId: s.serviceId,
                    serviceName: s.serviceName,
                    category: s.category,
                    variations: []
                });
            }
            groups.get(s.serviceId).variations.push(s);
        });
        return Array.from(groups.values());
    }, [services]);

    // Selection State
    const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(null);
    const [selectedServiceId, setSelectedServiceId] = useState<number | null>(null);

    // Derived State
    const selectedCategory = groupedServices.find(g => g.id === selectedCategoryId);
    const selectedService = services.find(s => s.id === selectedServiceId);

    // Booking Parameters
    const [date, setDate] = useState<string>(new Date().toISOString().split('T')[0]);
    const [timeSlot, setTimeSlot] = useState<string>('Morning');
    const [count, setCount] = useState<number>(1);
    const [frequency, setFrequency] = useState<string>('One-time');
    const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);

    // Derived Values
    const minHours = selectedService?.minHours || 1;
    const currentCount = Math.max(count, minHours);
    const totalAmount = selectedService ? (selectedService.pricePerHour * currentCount) : 0;

    // Handlers
    const handleCategorySelect = (categoryId: number) => {
        if (selectedCategoryId === categoryId) return;

        setSelectedCategoryId(categoryId);
        // Reset subcategory selection when changing category to force re-selection
        setSelectedServiceId(null);
    };

    const handleSubcategorySelect = (service: any) => {
        setSelectedServiceId(service.id);
        setCount(service.minHours);
    };

    const handleCheckoutSubmit = async (checkoutData: any) => {
        if (!session) {
            router.push(`/auth/login?callbackUrl=/provider/${provider.id}`);
            return;
        }

        if (!selectedService) return;

        try {
            const payload = {
                providerId: provider.id,
                serviceId: selectedService.serviceId,
                date: date,
                hours: currentCount,
                customerMobile: checkoutData.customerMobile,
                serviceArea: checkoutData.area,
                customerAddress: checkoutData.address,
                tasks: `[${frequency}] [${timeSlot}] ${selectedService.description || selectedService.serviceName} - ${checkoutData.customerName}`,
            };

            const response = await fetch('/api/bookings', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });

            if (!response.ok) {
                throw new Error('Booking failed');
            }

            showToast('Booking Successful!', 'success');
            setIsCheckoutOpen(false);

            setTimeout(() => {
                router.push('/dashboard/bookings');
            }, 1500);

        } catch (error) {
            console.error(error);
            showToast('Something went wrong. Please try again.', 'error');
        }
    };

    return (
        <div className="bg-gray-50 min-h-screen pb-20">
            <div className="container mx-auto px-4 py-8">

                {/* Breadcrumb / Header */}
                <div className="flex items-center gap-2 text-sm text-gray-500 mb-8">
                    <span>Home</span>
                    <ChevronRight className="w-4 h-4" />
                    <span>Providers</span>
                    <ChevronRight className="w-4 h-4" />
                    <span className="font-semibold text-[#003B30]">{provider.name}</span>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                    {/* Left Column: Selection Flow */}
                    <div className="lg:col-span-2 space-y-8">

                        {/* Step 1: Service Category Selection */}
                        <section className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                            <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                                <span className="w-8 h-8 rounded-full bg-[#003B30] text-white flex items-center justify-center text-sm">1</span>
                                Select Service
                            </h2>
                            <ServiceTileGrid
                                services={groupedServices}
                                selectedServiceId={selectedCategoryId}
                                onSelect={handleCategorySelect}
                            />
                        </section>

                        {/* Subcategory Selection - Appears below Category Selection */}
                        {selectedCategory && (
                            <section className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 animate-slide-up">
                                <SubcategorySelection
                                    categoryName={selectedCategory.serviceName}
                                    variations={selectedCategory.variations}
                                    selectedServiceId={selectedServiceId || undefined}
                                    onSelect={handleSubcategorySelect}
                                    onBack={() => {
                                        setSelectedCategoryId(null);
                                        setSelectedServiceId(null);
                                    }}
                                />
                            </section>
                        )}

                        {/* Step 2: Parameters - ALWAYS VISIBLE */}
                        <section className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 animate-slide-up">
                            <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                                <span className="w-8 h-8 rounded-full bg-[#003B30] text-white flex items-center justify-center text-sm">2</span>
                                Customize Booking
                            </h2>
                            <ServiceParameters
                                date={date}
                                setDate={setDate}
                                timeSlot={timeSlot}
                                setTimeSlot={setTimeSlot}
                                count={currentCount}
                                setCount={setCount}
                                frequency={frequency}
                                setFrequency={setFrequency}
                                minCount={minHours}
                            />
                        </section>
                    </div>

                    {/* Right Column: Cart Summary - ALWAYS VISIBLE */}
                    <div className="lg:col-span-1">
                        <CartSummary
                            serviceName={selectedService?.description || selectedService?.serviceName || 'Select a Service'}
                            pricePerHour={selectedService?.pricePerHour || 0}
                            count={currentCount}
                            frequency={frequency}
                            totalAmount={totalAmount}
                            onCheckout={() => setIsCheckoutOpen(true)}
                            disabled={!selectedService}
                        />
                    </div>

                </div>
            </div>

            {/* Checkout Modal */}
            <CheckoutModal
                isOpen={isCheckoutOpen}
                onClose={() => setIsCheckoutOpen(false)}
                onSubmitOrder={handleCheckoutSubmit}
                serviceName={selectedService?.description || selectedService?.serviceName || ''}
                totalAmount={totalAmount}
                initialData={{
                    name: session?.user?.name || '',
                    email: session?.user?.email || ''
                }}
            />
        </div>
    );
}
