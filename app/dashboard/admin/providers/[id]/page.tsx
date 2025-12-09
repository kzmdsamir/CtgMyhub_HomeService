'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';

interface AdminProviderDetailsPageProps {
    params: {
        id: string;
    };
}

export default function AdminProviderDetailsPage({ params }: AdminProviderDetailsPageProps) {
    const providerId = parseInt(params.id);
    const [provider, setProvider] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<'overview' | 'services' | 'bookings' | 'reviews'>('overview');

    useEffect(() => {
        if (providerId) {
            fetchProviderDetails();
        }
    }, [providerId]);

    const fetchProviderDetails = async () => {
        setLoading(true);
        try {
            const response = await fetch(`/api/admin/providers/${providerId}`);
            if (response.ok) {
                const data = await response.json();
                setProvider(data.provider);
            }
        } catch (error) {
            console.error('Error fetching provider details:', error);
        } finally {
            setLoading(false);
        }
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('bn-BD', {
            style: 'currency',
            currency: 'BDT',
            minimumFractionDigits: 0,
        }).format(amount);
    };

    const formatDate = (date: string) => {
        return new Date(date).toLocaleDateString('bn-BD', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    const getStatusBadge = (status: string) => {
        const statusConfig: any = {
            requested: { bg: 'bg-yellow-100', text: 'text-yellow-700', label: 'অনুরোধকৃত' },
            accepted: { bg: 'bg-blue-100', text: 'text-blue-700', label: 'গৃহীত' },
            in_progress: { bg: 'bg-purple-100', text: 'text-purple-700', label: 'চলমান' },
            completed: { bg: 'bg-green-100', text: 'text-green-700', label: 'সম্পন্ন' },
            cancelled: { bg: 'bg-red-100', text: 'text-red-700', label: 'বাতিল' },
            disputed: { bg: 'bg-orange-100', text: 'text-orange-700', label: 'বিতর্কিত' }
        };
        const config = statusConfig[status] || statusConfig.requested;
        return (
            <span className={`px-3 py-1 rounded-full text-xs font-medium ${config.bg} ${config.text}`}>
                {config.label}
            </span>
        );
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-primary"></div>
            </div>
        );
    }

    if (!provider) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] text-gray-500">
                <div className="text-6xl mb-4 opacity-20">🔍</div>
                <h2 className="text-xl font-semibold mb-2">প্রোভাইডার পাওয়া যায়নি</h2>
                <Link href="/dashboard/admin/providers" className="text-brand-primary hover:underline">
                    তালিকায় ফিরে যান
                </Link>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50/50 pb-12">
            {/* Back Button */}
            <div className="mb-6">
                <Link
                    href="/dashboard/admin/providers"
                    className="inline-flex items-center text-gray-600 hover:text-brand-primary transition-colors"
                >
                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                    </svg>
                    তালিকায় ফিরে যান
                </Link>
            </div>

            <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
                {/* Header */}
                <div className="bg-gradient-to-r from-brand-primary to-brand-secondary text-white p-8">
                    <div className="flex items-start justify-between">
                        <div className="flex items-center gap-6">
                            {provider.profile_picture ? (
                                <img
                                    src={provider.profile_picture}
                                    alt={provider.name}
                                    className="w-24 h-24 rounded-full border-4 border-white/20 shadow-lg object-cover"
                                />
                            ) : (
                                <div className="w-24 h-24 rounded-full border-4 border-white/20 shadow-lg bg-white/10 flex items-center justify-center text-4xl">
                                    👤
                                </div>
                            )}
                            <div>
                                <h1 className="text-3xl font-bold mb-1">{provider.name}</h1>
                                <p className="text-white/80 text-lg mb-2">{provider.phone}</p>
                                <div className="flex items-center gap-3">
                                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${provider.is_verified ? 'bg-green-500/20 text-green-50' : 'bg-yellow-500/20 text-yellow-50'
                                        } backdrop-blur-sm border border-white/10`}>
                                        {provider.is_verified ? '✓ যাচাইকৃত' : '⏳ যাচাই বাকি'}
                                    </span>
                                    <span className="flex items-center gap-1 text-white/90 bg-white/10 px-3 py-1 rounded-full backdrop-blur-sm border border-white/10">
                                        <span>⭐</span>
                                        {parseFloat(provider.rating).toFixed(1)}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Tabs */}
                <div className="border-b border-gray-200 bg-white sticky top-0 z-10">
                    <div className="flex gap-1 px-8">
                        {[
                            { id: 'overview', label: 'সারসংক্ষেপ' },
                            { id: 'services', label: 'সেবাসমূহ' },
                            { id: 'bookings', label: 'বুকিং' },
                            { id: 'reviews', label: 'রিভিউ' }
                        ].map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id as any)}
                                className={`px-6 py-4 font-medium transition-colors relative ${activeTab === tab.id
                                    ? 'text-brand-primary'
                                    : 'text-gray-500 hover:text-gray-700'
                                    }`}
                            >
                                {tab.label}
                                {activeTab === tab.id && (
                                    <motion.div
                                        layoutId="activeTab"
                                        className="absolute bottom-0 left-0 right-0 h-0.5 bg-brand-primary"
                                    />
                                )}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Content */}
                <div className="p-8">
                    {activeTab === 'overview' && (
                        <div className="space-y-8">
                            {/* Statistics Grid */}
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                                <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-6 border border-blue-200">
                                    <div className="text-3xl mb-3">📊</div>
                                    <div className="text-sm text-gray-600 font-medium uppercase tracking-wide">মোট বুকিং</div>
                                    <div className="text-3xl font-bold text-blue-700 mt-1">{provider.stats.total_bookings}</div>
                                </div>
                                <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-6 border border-green-200">
                                    <div className="text-3xl mb-3">✅</div>
                                    <div className="text-sm text-gray-600 font-medium uppercase tracking-wide">সম্পন্ন</div>
                                    <div className="text-3xl font-bold text-green-700 mt-1">{provider.stats.completed_bookings}</div>
                                </div>
                                <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-6 border border-purple-200">
                                    <div className="text-3xl mb-3">🔄</div>
                                    <div className="text-sm text-gray-600 font-medium uppercase tracking-wide">চলমান</div>
                                    <div className="text-3xl font-bold text-purple-700 mt-1">{provider.stats.active_bookings}</div>
                                </div>
                                <div className="bg-gradient-to-br from-emerald-50 to-emerald-100 rounded-xl p-6 border border-emerald-200">
                                    <div className="text-3xl mb-3">💰</div>
                                    <div className="text-sm text-gray-600 font-medium uppercase tracking-wide">মোট আয়</div>
                                    <div className="text-2xl font-bold text-emerald-700 mt-1">{formatCurrency(parseFloat(provider.stats.total_revenue))}</div>
                                </div>
                            </div>

                            {/* Provider Info */}
                            <div className="bg-gray-50 rounded-xl p-8 border border-gray-100">
                                <h3 className="text-lg font-bold text-gray-800 mb-6 flex items-center gap-2">
                                    <span className="w-1 h-6 bg-brand-primary rounded-full"></span>
                                    প্রোভাইডার তথ্য
                                </h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8">
                                    <div>
                                        <div className="text-sm text-gray-500 mb-1">বিভাগ</div>
                                        <div className="font-medium text-lg text-gray-800">{provider.division || 'N/A'}</div>
                                    </div>
                                    <div>
                                        <div className="text-sm text-gray-500 mb-1">জেলা</div>
                                        <div className="font-medium text-lg text-gray-800">{provider.district || 'N/A'}</div>
                                    </div>
                                    <div className="md:col-span-2">
                                        <div className="text-sm text-gray-500 mb-1">ঠিকানা</div>
                                        <div className="font-medium text-lg text-gray-800">{provider.address || 'N/A'}</div>
                                    </div>
                                    <div>
                                        <div className="text-sm text-gray-500 mb-1">যোগদানের তারিখ</div>
                                        <div className="font-medium text-lg text-gray-800">{formatDate(provider.created_at)}</div>
                                    </div>
                                    <div>
                                        <div className="text-sm text-gray-500 mb-1">সম্পন্ন কাজ</div>
                                        <div className="font-medium text-lg text-gray-800">{provider.jobs_done}</div>
                                    </div>
                                </div>
                                {provider.description && (
                                    <div className="mt-8 pt-8 border-t border-gray-200">
                                        <div className="text-sm text-gray-500 mb-2">বিবরণ</div>
                                        <div className="text-gray-700 leading-relaxed">{provider.description}</div>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {activeTab === 'services' && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {provider.services && provider.services.length > 0 ? (
                                provider.services.map((service: any) => (
                                    <div key={service.id} className="bg-white border border-gray-200 rounded-xl p-6 hover:shadow-lg transition-all duration-300 group">
                                        <div className="flex items-start justify-between mb-4">
                                            <div>
                                                <h4 className="font-bold text-lg text-gray-800 group-hover:text-brand-primary transition-colors">{service.name}</h4>
                                                <p className="text-sm text-gray-500">{service.category}</p>
                                            </div>
                                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${service.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>
                                                {service.is_active ? 'সক্রিয়' : 'নিষ্ক্রিয়'}
                                            </span>
                                        </div>

                                        {service.service_description && (
                                            <p className="text-gray-600 text-sm mb-4 line-clamp-2">{service.service_description}</p>
                                        )}

                                        <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                                            <div className="text-brand-primary font-bold text-lg">
                                                {formatCurrency(parseFloat(service.price_per_hour))}
                                                <span className="text-sm font-normal text-gray-500">/ঘণ্টা</span>
                                            </div>
                                            <span className="text-sm text-gray-500 bg-gray-50 px-3 py-1 rounded-lg">
                                                ন্যূনতম: {service.min_hours} ঘণ্টা
                                            </span>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="col-span-2 text-center py-16 text-gray-500 bg-gray-50 rounded-xl border border-dashed border-gray-300">
                                    <div className="text-4xl mb-3">🛠️</div>
                                    <p>কোনো সেবা যোগ করা হয়নি</p>
                                </div>
                            )}
                        </div>
                    )}

                    {activeTab === 'bookings' && (
                        <div className="space-y-4">
                            {provider.bookings && provider.bookings.length > 0 ? (
                                provider.bookings.map((booking: any) => (
                                    <div key={booking.id} className="bg-white border border-gray-200 rounded-xl p-6 hover:shadow-md transition-shadow">
                                        <div className="flex items-start justify-between mb-4">
                                            <div className="flex items-center gap-4">
                                                <div className="bg-blue-50 text-blue-600 w-12 h-12 rounded-lg flex items-center justify-center font-bold text-lg">
                                                    #{booking.id}
                                                </div>
                                                <div>
                                                    <h4 className="font-bold text-gray-800 text-lg">{booking.service_name}</h4>
                                                    <div className="flex items-center gap-2 text-sm text-gray-500">
                                                        <span>👤 {booking.customer_name}</span>
                                                        <span>•</span>
                                                        <span>📞 {booking.customer_phone}</span>
                                                    </div>
                                                </div>
                                            </div>
                                            {getStatusBadge(booking.status)}
                                        </div>
                                        <div className="grid grid-cols-3 gap-4 bg-gray-50 p-4 rounded-xl">
                                            <div>
                                                <span className="text-xs text-gray-500 uppercase tracking-wide">তারিখ</span>
                                                <div className="font-medium mt-1">{formatDate(booking.date)}</div>
                                            </div>
                                            <div>
                                                <span className="text-xs text-gray-500 uppercase tracking-wide">সময়</span>
                                                <div className="font-medium mt-1">{booking.hours} ঘণ্টা</div>
                                            </div>
                                            <div>
                                                <span className="text-xs text-gray-500 uppercase tracking-wide">মোট পরিমাণ</span>
                                                <div className="font-medium mt-1 text-brand-primary">{formatCurrency(parseFloat(booking.total_amount))}</div>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="text-center py-16 text-gray-500 bg-gray-50 rounded-xl border border-dashed border-gray-300">
                                    <div className="text-4xl mb-3">📅</div>
                                    <p>কোনো বুকিং নেই</p>
                                </div>
                            )}
                        </div>
                    )}

                    {activeTab === 'reviews' && (
                        <div className="space-y-6">
                            {provider.reviews && provider.reviews.length > 0 ? (
                                provider.reviews.map((review: any) => (
                                    <div key={review.id} className="bg-white border border-gray-200 rounded-xl p-6">
                                        <div className="flex items-start justify-between mb-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-400 to-pink-500 flex items-center justify-center text-white font-bold">
                                                    {review.customer_name.charAt(0)}
                                                </div>
                                                <div>
                                                    <h4 className="font-bold text-gray-800">{review.customer_name}</h4>
                                                    <p className="text-xs text-gray-500">{formatDate(review.created_at)}</p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-1 bg-yellow-50 px-3 py-1 rounded-full border border-yellow-100">
                                                <span className="font-bold text-yellow-700">{review.rating}.0</span>
                                                <span className="text-yellow-400">⭐</span>
                                            </div>
                                        </div>
                                        {review.comment && (
                                            <div className="bg-gray-50 rounded-lg p-4 text-gray-700 italic relative">
                                                <span className="absolute top-2 left-2 text-gray-300 text-4xl leading-none">"</span>
                                                <p className="relative z-10 px-4">{review.comment}</p>
                                            </div>
                                        )}
                                    </div>
                                ))
                            ) : (
                                <div className="text-center py-16 text-gray-500 bg-gray-50 rounded-xl border border-dashed border-gray-300">
                                    <div className="text-4xl mb-3">⭐</div>
                                    <p>কোনো রিভিউ নেই</p>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
