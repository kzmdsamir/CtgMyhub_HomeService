'use client';

import { ArrowRight, ShoppingBag } from 'lucide-react';
import { useMemo } from 'react';

interface CartItem {
    id: number;
    name: string;
    price: number;
    quantity: number;
}

interface MobileStickyCartProps {
    cartItems: CartItem[];
    totalAmount: number;
    onCheckout: () => void;
}

export default function MobileStickyCart({
    cartItems,
    totalAmount,
    onCheckout
}: MobileStickyCartProps) {

    // Calculate total quantity of items (e.g. 2 rooms + 1 kitchen = 3 items)
    const itemCount = useMemo(() => {
        return cartItems.reduce((sum, item) => sum + item.quantity, 0);
    }, [cartItems]);

    // Calculate potential savings (Mock logic for visual demo if needed, otherwise 0)
    // For now, we'll assume the displayed price is the final price.
    // If we wanted to show savings: const savings = totalAmount * 0.2; 
    const savings = 0;

    if (cartItems.length === 0) return null;

    return (
        <div className="fixed bottom-0 left-0 right-0 z-50 lg:hidden font-sans pb-safe animate-slide-up">
            {/* Gradient/Shadow overlay above the bar to smooth transition */}
            <div className="absolute -top-6 left-0 right-0 h-6 bg-gradient-to-t from-black/10 to-transparent pointer-events-none" />

            <div className="bg-[#0e4f45] text-white p-4 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)] rounded-t-2xl flex items-center justify-between gap-4">

                {/* Left Side: Summary */}
                <div className="flex flex-col">
                    <div className="flex items-center gap-1.5 text-xs text-brand-accent/90 mb-0.5">
                        <span className="font-medium">Total Services ({itemCount} {itemCount === 1 ? 'item' : 'items'})</span>
                    </div>
                    <div className="flex items-baseline gap-2">
                        <span className="text-xl font-bold">৳{totalAmount}</span>
                        {savings > 0 && (
                            <span className="text-xs text-green-300 font-medium">Saved ৳{savings.toFixed(0)}</span>
                        )}
                    </div>
                </div>

                {/* Right Side: Action Button */}
                <button
                    onClick={onCheckout}
                    className="flex items-center gap-2 bg-white text-[#003B30] px-6 py-3 rounded-xl font-bold shadow-sm active:scale-95 transition-transform"
                >
                    <span>Cart</span>
                    <ArrowRight className="w-4 h-4" />
                </button>
            </div>

            {/* Safe Area Spacer for iOS Home Indicator if needed (handled by pb-safe usually if added to tailwind config, otherwise manual padding) */}
            <div className="h-[env(safe-area-inset-bottom)] bg-[#0e4f45]" />
        </div>
    );
}
