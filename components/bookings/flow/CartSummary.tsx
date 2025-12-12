'use client';

import { ShoppingCart } from 'lucide-react';

interface CartSummaryProps {
    serviceName: string;
    pricePerHour: number;
    count: number;
    frequency: string;
    totalAmount: number;
    onCheckout: () => void;
    disabled?: boolean;
}

export default function CartSummary({
    serviceName,
    pricePerHour,
    count,
    frequency,
    totalAmount,
    onCheckout,
    disabled
}: CartSummaryProps) {
    return (
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 sticky top-24">
            <div className="flex items-center gap-2 mb-6 text-[#003B30] border-b border-gray-100 pb-4">
                <ShoppingCart className="w-5 h-5" />
                <h3 className="font-bold text-lg">Booking Summary</h3>
            </div>

            <div className="space-y-4 mb-8">
                <div>
                    <h4 className="font-semibold text-gray-900">{serviceName}</h4>
                    <p className="text-sm text-gray-500">{frequency}</p>
                </div>

                <div className="flex justify-between items-center text-sm">
                    <span className="text-gray-600">Rate (per unit/hr)</span>
                    <span className="font-medium">৳{pricePerHour}</span>
                </div>

                <div className="flex justify-between items-center text-sm">
                    <span className="text-gray-600">Quantity</span>
                    <span className="font-medium">{count}</span>
                </div>

                <div className="border-t border-dashed border-gray-200 mt-4 pt-4">
                    <div className="flex justify-between items-center">
                        <span className="text-gray-800 font-bold">Total Estimate</span>
                        <span className="text-2xl font-bold text-[#003B30]">৳{totalAmount}</span>
                    </div>
                    <p className="text-[10px] text-gray-400 mt-1 text-right">Includes all taxes and fees</p>
                </div>
            </div>

            <button
                onClick={onCheckout}
                disabled={disabled}
                className={`
          w-full py-4 rounded-xl font-bold text-lg shadow-lg transition-all transform
          ${disabled
                        ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                        : 'bg-[#003B30] text-white hover:bg-[#002f26] hover:-translate-y-1 hover:shadow-xl'
                    }
        `}
            >
                Proceed to Checkout
            </button>

            <div className="mt-4 flex items-center justify-center gap-2 text-xs text-gray-400">
                <span>🔒 Secure Checkout</span>
                <span>•</span>
                <span>💯 Satisfaction Guaranteed</span>
            </div>
        </div>
    );
}
