'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { MapPin, Search, ChevronDown, Filter, LayoutGrid } from 'lucide-react';
import { getAllLocations } from '@/lib/chittagong-locations';

interface Service {
    id: number;
    name: string;
}

export default function NewFilterBar() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [services, setServices] = useState<Service[]>([]);
    const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
    const dropdownRef = useRef<HTMLDivElement>(null);

    // State
    const [serviceId, setServiceId] = useState(searchParams.get('service') || '');
    const [area, setArea] = useState(searchParams.get('area') || '');

    const locations = getAllLocations();

    // Close dropdowns on click outside
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setActiveDropdown(null);
            }
        }
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Fetch services
    useEffect(() => {
        fetch('/api/services')
            .then(res => res.json())
            .then(data => setServices(data.services || []))
            .catch(console.error);
    }, []);

    const handleSearch = () => {
        let url = `/search?service=${serviceId}`;
        if (area) {
            const loc = locations.find(l => l.area === area);
            url += `&area=${encodeURIComponent(area)}`;
            if (loc) {
                url += `&lat=${loc.lat}&lng=${loc.lng}`;
            }
        }
        router.push(url);
        setActiveDropdown(null);
    };

    const getServiceName = () => services.find(s => s.id.toString() === serviceId)?.name || 'সকল সার্ভিস';

    return (
        <div className="relative z-50 w-full max-w-5xl mx-auto" ref={dropdownRef}>
            <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-2 flex flex-col md:flex-row divide-y md:divide-y-0 md:divide-x divide-gray-100 items-center">

                {/* Service Dropdown */}
                <div className="relative flex-1 group w-full">
                    <button
                        onClick={() => setActiveDropdown(activeDropdown === 'service' ? null : 'service')}
                        className={`w-full text-left px-5 py-3 rounded-xl hover:bg-gray-50 transition-colors ${activeDropdown === 'service' ? 'bg-gray-50' : ''}`}
                    >
                        <div className="flex items-center gap-2 mb-1">
                            <LayoutGrid className="w-3.5 h-3.5 text-brand-primary" />
                            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">সার্ভিস ক্যাটাগরি</span>
                        </div>
                        <div className="text-gray-900 font-bold text-base truncate flex items-center justify-between">
                            {serviceId ? getServiceName() : 'সার্ভিস নির্বাচন করুন'}
                            <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${activeDropdown === 'service' ? 'rotate-180' : ''}`} />
                        </div>
                    </button>

                    {activeDropdown === 'service' && (
                        <div className="absolute top-full left-0 mt-3 w-full md:w-80 bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden py-2 animate-fade-in max-h-80 overflow-y-auto z-50">
                            <div className="px-5 py-2 text-xs font-semibold text-gray-400 uppercase tracking-widest">জনপ্রিয় সার্ভিসসমূহ</div>
                            <button
                                onClick={() => { setServiceId(''); setActiveDropdown(null); }}
                                className={`w-full text-left px-5 py-3 hover:bg-gray-50 transition-colors border-l-4 ${!serviceId ? 'border-brand-primary bg-brand-primary/5 text-brand-primary font-bold' : 'border-transparent text-gray-700 font-medium'}`}
                            >
                                সকল সার্ভিস
                            </button>
                            {services.map(s => (
                                <button
                                    key={s.id}
                                    onClick={() => { setServiceId(s.id.toString()); setActiveDropdown(null); }}
                                    className={`w-full text-left px-5 py-3 hover:bg-gray-50 transition-colors border-l-4 ${serviceId === s.id.toString() ? 'border-brand-primary bg-brand-primary/5 text-brand-primary font-bold' : 'border-transparent text-gray-700 font-medium'}`}
                                >
                                    {s.name}
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                {/* Location Dropdown */}
                <div className="relative flex-1 group w-full">
                    <button
                        onClick={() => setActiveDropdown(activeDropdown === 'location' ? null : 'location')}
                        className={`w-full text-left px-5 py-3 rounded-xl hover:bg-gray-50 transition-colors ${activeDropdown === 'location' ? 'bg-gray-50' : ''}`}
                    >
                        <div className="flex items-center gap-2 mb-1">
                            <MapPin className="w-3.5 h-3.5 text-brand-primary" />
                            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">এলাকা</span>
                        </div>
                        <div className="text-gray-900 font-bold text-base truncate flex items-center justify-between">
                            {area || 'পুরো চট্টগ্রাম'}
                            <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${activeDropdown === 'location' ? 'rotate-180' : ''}`} />
                        </div>
                    </button>

                    {activeDropdown === 'location' && (
                        <div className="absolute top-full left-0 mt-3 w-full md:w-80 bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden py-2 animate-fade-in max-h-80 overflow-y-auto z-50">
                            <button
                                onClick={() => { setArea(''); setActiveDropdown(null); }}
                                className={`w-full text-left px-5 py-3 hover:bg-gray-50 transition-colors border-l-4 ${!area ? 'border-brand-primary bg-brand-primary/5 text-brand-primary font-bold' : 'border-transparent text-gray-700 font-medium'}`}
                            >
                                পুরো চট্টগ্রাম (যেকোনো এলাকা)
                            </button>
                            {locations.map(loc => (
                                <button
                                    key={loc.area}
                                    onClick={() => { setArea(loc.area); setActiveDropdown(null); }}
                                    className={`w-full text-left px-5 py-3 hover:bg-gray-50 transition-colors border-l-4 ${area === loc.area ? 'border-brand-primary bg-brand-primary/5 text-brand-primary font-bold' : 'border-transparent text-gray-700 font-medium'}`}
                                >
                                    {loc.area}
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                {/* Filter / Sort (Mock for UI completeness) */}
                <div className="relative md:w-56 group hidden md:block">
                    <button
                        className="w-full text-left px-5 py-3 rounded-xl hover:bg-gray-50 transition-colors flex items-center justify-between"
                        onClick={() => setActiveDropdown(activeDropdown === 'filter' ? null : 'filter')}
                    >
                        <div>
                            <div className="flex items-center gap-2 mb-1">
                                <Filter className="w-3.5 h-3.5 text-brand-primary" />
                                <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">ফিল্টার</span>
                            </div>
                            <div className="text-gray-900 font-bold text-base">যেকোনো বাজেট</div>
                        </div>
                        <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${activeDropdown === 'filter' ? 'rotate-180' : ''}`} />
                    </button>
                    {activeDropdown === 'filter' && (
                        <div className="absolute top-full right-0 mt-3 w-72 bg-white rounded-2xl shadow-xl border border-gray-100 p-5 animate-fade-in z-50">
                            <div className="text-xs font-bold text-gray-400 uppercase mb-3 tracking-widest">বাজেট রেঞ্জ</div>
                            <div className="flex gap-2 mb-6">
                                <button className="flex-1 py-2.5 rounded-lg border border-gray-200 text-sm font-bold text-gray-600 hover:border-brand-primary hover:text-brand-primary hover:bg-brand-primary/5 transition-colors">৳</button>
                                <button className="flex-1 py-2.5 rounded-lg border border-brand-primary bg-brand-primary/5 text-brand-primary text-sm font-bold transition-colors">৳৳</button>
                                <button className="flex-1 py-2.5 rounded-lg border border-gray-200 text-sm font-bold text-gray-600 hover:border-brand-primary hover:text-brand-primary hover:bg-brand-primary/5 transition-colors">৳৳৳</button>
                            </div>
                            <div className="text-xs font-bold text-gray-400 uppercase mb-3 tracking-widest">সাজান (Sort By)</div>
                            <div className="space-y-2">
                                <label className="flex items-center gap-3 text-sm p-2 cursor-pointer hover:bg-gray-50 rounded-lg transition-colors">
                                    <input type="radio" name="sort" className="w-4 h-4 text-brand-primary border-gray-300 focus:ring-brand-primary" defaultChecked />
                                    <span className="font-medium text-gray-700">জনপ্রিয় (Recommended)</span>
                                </label>
                                <label className="flex items-center gap-3 text-sm p-2 cursor-pointer hover:bg-gray-50 rounded-lg transition-colors">
                                    <input type="radio" name="sort" className="w-4 h-4 text-brand-primary border-gray-300 focus:ring-brand-primary" />
                                    <span className="font-medium text-gray-700">সেরা রেটিং (Top Rated)</span>
                                </label>
                            </div>
                        </div>
                    )}
                </div>

                {/* Search Button */}
                <div className="p-2 w-full md:w-auto">
                    <button
                        onClick={handleSearch}
                        className="w-full md:w-14 h-14 rounded-xl bg-brand-primary hover:bg-brand-secondary text-white flex items-center justify-center shadow-lg shadow-brand-primary/30 transform transition-all hover:scale-105 active:scale-95"
                    >
                        <Search className="w-6 h-6" />
                    </button>
                </div>
            </div>
        </div>
    );
}
