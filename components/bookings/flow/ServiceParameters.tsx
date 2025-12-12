'use client';

import { Calendar, Clock, Minus, Plus } from 'lucide-react';

interface ServiceParametersProps {
    date: string;
    setDate: (date: string) => void;
    timeSlot: string;
    setTimeSlot: (slot: string) => void;
    count: number;
    setCount: (count: number) => void;
    frequency: string;
    setFrequency: (freq: string) => void;
    minCount: number;
}

export default function ServiceParameters({
    date,
    setDate,
    timeSlot,
    setTimeSlot,
    count,
    setCount,
    frequency,
    setFrequency,
    minCount
}: ServiceParametersProps) {

    // Generate next 7 days for date picker
    const dates = Array.from({ length: 7 }, (_, i) => {
        const d = new Date();
        d.setDate(d.getDate() + i);
        return {
            full: d.toISOString().split('T')[0],
            day: d.toLocaleDateString('en-US', { weekday: 'short' }),
            date: d.getDate(),
            month: d.toLocaleDateString('en-US', { month: 'short' })
        };
    });

    const timeSlots = [
        { id: 'morning', label: 'Morning', range: 'সকাল ৯টা - দুপুর ১২টা' },
        { id: 'afternoon', label: 'Afternoon', range: 'দুপুর ১২টা - বিকাল ৪টা' },
        { id: 'evening', label: 'Evening', range: 'বিকাল ৪টা - রাত ৮টা' },
    ];

    const frequencies = [
        { id: 'One-time', label: 'একবার' },
        { id: 'Weekly', label: 'সাপ্তাহিক' },
        { id: 'Monthly', label: 'মাসিক' }
    ];

    return (
        <div className="space-y-8 animate-fade-in">

            {/* Frequency Toggle */}
            <div className="bg-gray-100 p-1 rounded-xl inline-flex w-full md:w-auto">
                {frequencies.map((freq) => (
                    <button
                        key={freq.id}
                        onClick={() => setFrequency(freq.id)}
                        className={`
              flex-1 md:flex-none px-6 py-2 rounded-lg text-sm font-semibold transition-all
              ${frequency === freq.id
                                ? 'bg-[#003B30] text-white shadow-md'
                                : 'text-gray-500 hover:text-gray-900'
                            }
            `}
                    >
                        {freq.label}
                    </button>
                ))}
            </div>

            {/* Date Selection */}
            <div className="space-y-3">
                <label className="flex items-center gap-2 font-bold text-gray-800">
                    <Calendar className="w-4 h-4 text-[#003B30]" />
                    তারিখ নির্বাচন করুন
                </label>
                <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
                    {dates.map((item) => (
                        <button
                            key={item.full}
                            onClick={() => setDate(item.full)}
                            className={`
                flex-none w-20 p-3 rounded-xl border-2 transition-all flex flex-col items-center justify-center
                ${date === item.full
                                    ? 'border-[#003B30] bg-[#003B30] text-white'
                                    : 'border-gray-100 bg-white text-gray-600 hover:border-[#003B30]/30'
                                }
              `}
                        >
                            <span className="text-xs opacity-70">{item.day}</span>
                            <span className="text-lg font-bold">{item.date}</span>
                            <span className="text-[10px] opacity-70">{item.month}</span>
                        </button>
                    ))}
                </div>
            </div>

            {/* Time Slot Selection */}
            <div className="space-y-3">
                <label className="flex items-center gap-2 font-bold text-gray-800">
                    <Clock className="w-4 h-4 text-[#003B30]" />
                    সময় নির্বাচন করুন
                </label>
                <div className="grid grid-cols-3 gap-3">
                    {timeSlots.map((slot) => (
                        <button
                            key={slot.id}
                            onClick={() => setTimeSlot(slot.label)}
                            className={`
                p-3 rounded-xl border-2 transition-all text-center
                ${timeSlot === slot.label
                                    ? 'border-[#003B30] bg-[#003B30]/5 text-[#003B30] font-bold'
                                    : 'border-gray-100 bg-white text-gray-600 hover:border-[#003B30]/30'
                                }
              `}
                        >
                            <div className="text-sm">{slot.label}</div>
                            <div className="text-[10px] opacity-70 text-gray-500">{slot.range}</div>
                        </button>
                    ))}
                </div>
            </div>

            {/* Quantity / Room Counter */}
            <div className="space-y-3">
                <label className="flex items-center gap-2 font-bold text-gray-800">
                    পরিমাণ / ঘণ্টা
                </label>
                <div className="bg-white border border-gray-200 rounded-xl p-4 flex justify-between items-center">
                    <div>
                        <div className="font-semibold text-gray-900">সময়সীমা / ইউনিট</div>
                        <div className="text-xs text-gray-500">স্ট্যান্ডার্ড সার্ভিসের সময়ের উপর ভিত্তি করে</div>
                    </div>

                    <div className="flex items-center gap-4 bg-gray-50 rounded-lg p-1">
                        <button
                            onClick={() => count > minCount && setCount(count - 1)}
                            className={`p-2 rounded-md transition-colors ${count <= minCount ? 'text-gray-300' : 'text-[#003B30] hover:bg-white shadow-sm'}`}
                            disabled={count <= minCount}
                        >
                            <Minus className="w-4 h-4" />
                        </button>
                        <span className="w-8 text-center font-bold text-lg">{count}</span>
                        <button
                            onClick={() => setCount(count + 1)}
                            className="p-2 rounded-md text-[#003B30] hover:bg-white shadow-sm transition-colors"
                        >
                            <Plus className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            </div>

        </div>
    );
}
