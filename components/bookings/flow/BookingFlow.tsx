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
import ProviderProfileHeader from './ProviderProfileHeader';

import MobileStickyCart from './MobileStickyCart';
import { TRANSPORT_FEE } from '@/lib/constants';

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

    // Cart State
    // Map<providerServiceId, CartItem>
    type CartItem = {
        id: number; // providerServiceId
        serviceId: number; // generic serviceId
        name: string;
        price: number;
        quantity: number;
        minQuantity: number;
    };
    const [cartItems, setCartItems] = useState<Map<number, CartItem>>(new Map());

    // Selection State
    const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(null);

    // Derived State
    const selectedCategory = groupedServices.find(g => g.id === selectedCategoryId);

    // Booking Parameters
    const [date, setDate] = useState<string>(new Date().toISOString().split('T')[0]);
    const [timeSlot, setTimeSlot] = useState<string>('Morning');
    const [frequency, setFrequency] = useState<string>('One-time');
    const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);

    // Derived Values
    const cartList = Array.from(cartItems.values());
    const subTotal = cartList.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const totalAmount = subTotal + (subTotal > 0 ? TRANSPORT_FEE : 0);

    // Handlers
    const handleCategorySelect = (categoryId: number) => {
        if (selectedCategoryId === categoryId) return;
        setSelectedCategoryId(categoryId);
        // We DO NOT reset cart when changing category, allowing mix-and-match if desired,
        // OR we can clear it if we want strict category isolation.
        // For now, let's keep it flexible or maybe prompt user? 
        // Requirement says "Select Cleaning Type" ... usually implies one category active.
        // Let's clear cart if switching main category to avoid confusion for now, OR keep it.
        // Given the UI is "Step 1 -> Step 2", usually implies linear flow.
        // Let's clear cart to be safe and simple.
        setCartItems(new Map());
    };

    const handleQuantityChange = (service: any, delta: number) => {
        setCartItems(prev => {
            const newMap = new Map(prev);
            const currentItem = newMap.get(service.id);

            if (!currentItem && delta > 0) {
                // Add new item
                newMap.set(service.id, {
                    id: service.id,
                    serviceId: service.serviceId,
                    name: service.description || service.serviceName,
                    price: service.pricePerHour,
                    quantity: Math.max(1, service.minHours), // Default to minHours
                    minQuantity: service.minHours
                });
            } else if (currentItem) {
                const newQty = currentItem.quantity + delta;
                if (newQty <= 0) {
                    newMap.delete(service.id);
                } else {
                    newMap.set(service.id, { ...currentItem, quantity: newQty });
                }
            }
            return newMap;
        });
    };

    const handleCheckoutSubmit = async (checkoutData: any) => {
        if (!session) {
            router.push(`/auth/login?callbackUrl=/provider/${provider.id}`);
            return;
        }

        if (cartItems.size === 0) return;

        try {
            // Pick the first item's serviceId as the main one for DB compatibility
            const primaryItem = cartList[0];

            // Construct description string
            const itemsDescription = cartList.map(item => `[${item.name} x${item.quantity}]`).join(' ');

            const payload = {
                providerId: provider.id,
                serviceId: primaryItem.serviceId, // Generic ID
                items: cartList.map(item => ({
                    providerServiceId: item.id,
                    quantity: item.quantity
                })),
                date: date,
                // hours field is somewhat irrelevant for multi-item unless we sum them up or use 1.
                // We'll send sum of quantities as hours for now to approximate, or 1.
                // Actually, backend needs valid hours for simple logic? 
                // Let's send 1 and let backend validate price using 'items'.
                hours: 1,
                customerMobile: checkoutData.customerMobile,
                serviceArea: checkoutData.area,
                customerAddress: checkoutData.address,
                tasks: `${itemsDescription} [${frequency}] [${timeSlot}] - ${checkoutData.customerName}`,
            };

            const response = await fetch('/api/bookings', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error('Booking failed');
            }

            showToast('Booking Successful!', 'success');
            setIsCheckoutOpen(false);

            // Wait briefly for toast then redirect to success page
            const bookingId = result.booking?.id;
            setTimeout(() => {
                if (bookingId) {
                    router.push(`/booking/success/${bookingId}`);
                } else {
                    router.push('/dashboard/bookings');
                }
            }, 1000);

        } catch (error) {
            console.error(error);
            showToast('Something went wrong. Please try again.', 'error');
        }
    };

    return (
        <div className="bg-gray-50 min-h-screen pb-20">
            <div className="container mx-auto px-4 py-8">

                {/* Breadcrumb / Header */}
                <div className="flex items-center gap-2 text-sm text-gray-500 mb-6">
                    <span>Home</span>
                    <ChevronRight className="w-4 h-4" />
                    <span>Providers</span>
                    <ChevronRight className="w-4 h-4" />
                    <span className="font-semibold text-[#003B30]">{provider.name}</span>
                </div>

                {/* New Provider Trust Header */}
                <ProviderProfileHeader provider={provider} />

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
                                    cartItems={cartItems}
                                    onQuantityChange={handleQuantityChange}
                                    onBack={() => {
                                        setSelectedCategoryId(null);
                                        setCartItems(new Map());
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
                                count={1}
                                setCount={() => { }}
                                frequency={frequency}
                                setFrequency={setFrequency}
                                minCount={1}
                            />
                        </section>
                    </div>

                    {/* Right Column: Cart Summary - ALWAYS VISIBLE */}
                    <div className="lg:col-span-1">
                        <CartSummary
                            serviceName={selectedCategory?.serviceName || 'Select Services'}
                            cartItems={cartList}
                            totalAmount={totalAmount}
                            onCheckout={() => setIsCheckoutOpen(true)}
                            disabled={cartList.length === 0}
                        />
                    </div>

                </div>
            </div>


            {/* Mobile Sticky Cart Bar */}
            <MobileStickyCart
                cartItems={cartList}
                totalAmount={totalAmount}
                onCheckout={() => setIsCheckoutOpen(true)}
            />

            {/* Checkout Modal */}
            <CheckoutModal
                isOpen={isCheckoutOpen}
                onClose={() => setIsCheckoutOpen(false)}
                onSubmitOrder={handleCheckoutSubmit}
                serviceName={cartList.length > 0 ? `${cartList[0].name} ${cartList.length > 1 ? `+ ${cartList.length - 1} more` : ''}` : ''}
                totalAmount={totalAmount}
                initialData={{
                    name: session?.user?.name || '',
                    email: session?.user?.email || ''
                }}
            />
        </div >
    );
}
