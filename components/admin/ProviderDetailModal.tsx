'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface ProviderDetailModalProps {
    providerId: number | null;
    isOpen: boolean;
    onClose: () => void;
    onRefresh: () => void;
}

export default function ProviderDetailModal({ providerId, isOpen, onClose, onRefresh }: ProviderDetailModalProps) {
    const [provider, setProvider] = useState<any>(null);
    const [loading, setLoading] = useState(false);
    const [activeTab, setActiveTab] = useState<'overview' | 'services' | 'bookings' | 'reviews'>('overview');

    useEffect(() => {
        if (providerId && isOpen) {
            fetchProviderDetails();
        }
    }, [providerId, isOpen]);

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

    if (!isOpen) return null;

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-50 overflow-hidden">
                {/* Backdrop */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                    onClick={onClose}
                />

                {/* Modal */}
                <motion.div
                    initial={{ x: '100%' }}
                    animate={{ x: 0 }}
                    exit={{ x: '100%' }}
                    transition={{ type: 'spring', damping: 30, stiffness: 300 }}
                    className="absolute right-0 top-0 bottom-0 w-full max-w-3xl bg-white shadow-2xl overflow-y-auto"
                >
                    {loading ? (
                        <div className="flex items-center justify-center h-full">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-primary"></div>
                        </div>
                    ) : provider ? (
                        <div>
                            {/* Header */}
                            <div className="sticky top-0 z-10 bg-gradient-to-r from-brand-primary to-brand-secondary text-white p-6 shadow-lg">
                                <div className="flex items-start justify-between">
                                    <div className="flex items-center gap-4">
                                        {provider.profile_picture ? (
                                            <img
                                                src={provider.profile_picture}
                                                alt={provider.name}
                                                className="w-20 h-20 rounded-full border-4 border-white shadow-lg object-cover"
                                            />
                                        ) : (
                                            <div className="w-20 h-20 rounded-full border-4 border-white shadow-lg bg-white/20 flex items-center justify-center text-3xl">
                                                👤
                                            </div>
                                        )}
                                        <div>
                                            <h2 className="text-2xl font-bold">{provider.name}</h2>
                                            <p className="text-white/80">{provider.phone}</p>
                                            <div className="flex items-center gap-2 mt-2">
                                                <span className={`px-3 py-1 rounded-full text-xs font-medium ${provider.is_verified ? 'bg-green-500' : 'bg-yellow-500'}`}>
                                                    {provider.is_verified ? '✓ যাচাইকৃত' : '⏳ যাচাই বাকি'}
                                                </span>
                                                <span className="text-white/90">⭐ {parseFloat(provider.rating).toFixed(1)}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <button
                                        onClick={onClose}
                                        className="text-white hover:bg-white/20 rounded-full p-2 transition-colors"
                                    >
                                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                        </svg>
                                    </button>
                                </div>
                            </div>

                            {/* Tabs */}
                            <div className="border-b border-gray-200 bg-white sticky top-[140px] z-10">
                                <div className="flex gap-1 px-6">
                                    {[
                                        { id: 'overview', label: 'সারসংক্ষেপ' },
                                        { id: 'services', label: 'সেবাসমূহ' },
                                        { id: 'bookings', label: 'বুকিং' },
                                        { id: 'reviews', label: 'রিভিউ' }
                                    ].map((tab) => (
                                        <button
                                            key={tab.id}
                                            onClick={() => setActiveTab(tab.id as any)}
                                            className={`px-6 py-3 font-medium transition-colors relative ${activeTab === tab.id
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
                            <div className="p-6">
                                {activeTab === 'overview' && (
                                    <div className="space-y-6">
                                        {/* Statistics Grid */}
                                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                            <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-4 border border-blue-200">
                                                <div className="text-2xl mb-2">📊</div>
                                                <div className="text-sm text-gray-600">মোট বুকিং</div>
                                                <div className="text-2xl font-bold text-blue-700">{provider.stats.total_bookings}</div>
                                            </div>
                                            <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-4 border border-green-200">
                                                <div className="text-2xl mb-2">✅</div>
                                                <div className="text-sm text-gray-600">সম্পন্ন</div>
                                                <div className="text-2xl font-bold text-green-700">{provider.stats.completed_bookings}</div>
                                            </div>
                                            <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-4 border border-purple-200">
                                                <div className="text-2xl mb-2">🔄</div>
                                                <div className="text-sm text-gray-600">চলমান</div>
                                                <div className="text-2xl font-bold text-purple-700">{provider.stats.active_bookings}</div>
                                            </div>
                                            <div className="bg-gradient-to-br from-emerald-50 to-emerald-100 rounded-xl p-4 border border-emerald-200">
                                                <div className="text-2xl mb-2">💰</div>
                                                <div className="text-sm text-gray-600">মোট আয়</div>
                                                <div className="text-xl font-bold text-emerald-700">{formatCurrency(parseFloat(provider.stats.total_revenue))}</div>
                                            </div>
                                        </div>

                                        {/* Provider Info */}
                                        <div className="bg-gray-50 rounded-xl p-6 space-y-4">
                                            <h3 className="text-lg font-semibold text-gray-800 mb-4">প্রোভাইডার তথ্য</h3>
                                            <div className="grid grid-cols-2 gap-4">
                                                <div>
                                                    <div className="text-sm text-gray-500">বিভাগ</div>
                                                    <div className="font-medium">{provider.division || 'N/A'}</div>
                                                </div>
                                                <div>
                                                    <div className="text-sm text-gray-500">জেলা</div>
                                                    <div className="font-medium">{provider.district || 'N/A'}</div>
                                                </div>
                                                <div className="col-span-2">
                                                    <div className="text-sm text-gray-500">ঠিকানা</div>
                                                    <div className="font-medium">{provider.address || 'N/A'}</div>
                                                </div>
                                                <div>
                                                    <div className="text-sm text-gray-500">যোগদানের তারিখ</div>
                                                    <div className="font-medium">{formatDate(provider.created_at)}</div>
                                                </div>
                                                <div>
                                                    <div className="text-sm text-gray-500">সম্পন্ন কাজ</div>
                                                    <div className="font-medium">{provider.jobs_done}</div>
                                                </div>
                                            </div>
                                            {provider.description && (
                                                <div>
                                                    <div className="text-sm text-gray-500 mb-1">বিবরণ</div>
                                                    <div className="text-gray-700">{provider.description}</div>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                )}

                                {activeTab === 'services' && (
                                    <div className="space-y-4">
                                        {provider.services && provider.services.length > 0 ? (
                                            provider.services.map((service: any) => (
                                                <div key={service.id} className="bg-white border border-gray-200 rounded-xl p-5 hover:shadow-md transition-shadow">
                                                    <div className="flex items-start justify-between">
                                                        <div className="flex-1">
                                                            <h4 className="font-semibold text-lg text-gray-800">{service.name}</h4>
                                                            <p className="text-sm text-gray-500 mb-2">{service.category}</p>
                                                            {service.service_description && (
                                                                <p className="text-gray-600 text-sm mb-3">{service.service_description}</p>
                                                            )}
                                                            <div className="flex items-center gap-4 text-sm">
                                                                <span className="text-brand-primary font-semibold">
                                                                    {formatCurrency(parseFloat(service.price_per_hour))}/ঘণ্টা
                                                                </span>
                                                                <span className="text-gray-500">
                                                                    ন্যূনতম: {service.min_hours} ঘণ্টা
                                                                </span>
                                                            </div>
                                                        </div>
                                                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${service.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>
                                                            {service.is_active ? 'সক্রিয়' : 'নিষ্ক্রিয়'}
                                                        </span>
                                                    </div>
                                                </div>
                                            ))
                                        ) : (
                                            <div className="text-center py-12 text-gray-500">
                                                কোনো সেবা যোগ করা হয়নি
                                            </div>
                                        )}
                                    </div>
                                )}

                                {activeTab === 'bookings' && (
                                    <div className="space-y-3">
                                        {provider.bookings && provider.bookings.length > 0 ? (
                                            provider.bookings.map((booking: any) => (
                                                <div key={booking.id} className="bg-white border border-gray-200 rounded-xl p-4 hover:shadow-md transition-shadow">
                                                    <div className="flex items-start justify-between mb-3">
                                                        <div>
                                                            <h4 className="font-semibold text-gray-800">{booking.service_name}</h4>
                                                            <p className="text-sm text-gray-500">বুকিং #{booking.id}</p>
                                                        </div>
                                                        {getStatusBadge(booking.status)}
                                                    </div>
                                                    <div className="grid grid-cols-2 gap-3 text-sm">
                                                        <div>
                                                            <span className="text-gray-500">গ্রাহক:</span>
                                                            <span className="ml-2 font-medium">{booking.customer_name}</span>
                                                        </div>
                                                        <div>
                                                            <span className="text-gray-500">তারিখ:</span>
                                                            <span className="ml-2 font-medium">{formatDate(booking.date)}</span>
                                                        </div>
                                                        <div>
                                                            <span className="text-gray-500">সময়:</span>
                                                            <span className="ml-2 font-medium">{booking.hours} ঘণ্টা</span>
                                                        </div>
                                                        <div>
                                                            <span className="text-gray-500">পরিমাণ:</span>
                                                            <span className="ml-2 font-medium text-brand-primary">{formatCurrency(parseFloat(booking.total_amount))}</span>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))
                                        ) : (
                                            <div className="text-center py-12 text-gray-500">
                                                কোনো বুকিং নেই
                                            </div>
                                        )}
                                    </div>
                                )}

                                {activeTab === 'reviews' && (
                                    <div className="space-y-4">
                                        {provider.reviews && provider.reviews.length > 0 ? (
                                            provider.reviews.map((review: any) => (
                                                <div key={review.id} className="bg-white border border-gray-200 rounded-xl p-5">
                                                    <div className="flex items-start justify-between mb-3">
                                                        <div>
                                                            <h4 className="font-semibold text-gray-800">{review.customer_name}</h4>
                                                            <p className="text-sm text-gray-500">{formatDate(review.created_at)}</p>
                                                        </div>
                                                        <div className="flex items-center gap-1">
                                                            {[...Array(5)].map((_, i) => (
                                                                <span key={i} className={i < review.rating ? 'text-yellow-400' : 'text-gray-300'}>
                                                                    ⭐
                                                                </span>
                                                            ))}
                                                        </div>
                                                    </div>
                                                    {review.comment && (
                                                        <p className="text-gray-700">{review.comment}</p>
                                                    )}
                                                </div>
                                            ))
                                        ) : (
                                            <div className="text-center py-12 text-gray-500">
                                                কোনো রিভিউ নেই
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    ) : null}
                </motion.div>
            </div>
        </AnimatePresence>
    );
}
