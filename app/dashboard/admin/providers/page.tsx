'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import ProviderStatsCards from '@/components/admin/ProviderStatsCards';
import ProviderDetailModal from '@/components/admin/ProviderDetailModal';

interface Provider {
    id: number;
    name: string;
    phone: string;
    rating: number;
    jobs_done: number;
    is_verified: boolean;
    created_at: string;
    district: string;
    division: string;
    address: string;
    profile_picture: string;
    services: any[];
    stats: {
        total_bookings: number;
        completed_bookings: number;
        services_count: number;
        total_revenue: number;
    };
}

export default function AdminProvidersPage() {
    const [providers, setProviders] = useState<Provider[]>([]);
    const [filteredProviders, setFilteredProviders] = useState<Provider[]>([]);
    const [statistics, setStatistics] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState<'all' | 'verified' | 'pending'>('all');
    const [sortBy, setSortBy] = useState<'name' | 'rating' | 'jobs' | 'revenue' | 'date'>('date');
    const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
    const [selectedProvider, setSelectedProvider] = useState<number | null>(null);
    const [showDetailModal, setShowDetailModal] = useState(false);
    const [actionLoading, setActionLoading] = useState<number | null>(null);

    useEffect(() => {
        fetchProviders();
    }, []);

    useEffect(() => {
        filterAndSortProviders();
    }, [providers, searchTerm, filterStatus, sortBy, sortOrder]);

    const fetchProviders = async () => {
        try {
            const response = await fetch('/api/admin/providers', { cache: 'no-store' });
            if (response.ok) {
                const data = await response.json();
                console.log('Fetched providers data:', data);
                setProviders(data.providers || []);
                setStatistics(data.statistics);
            } else {
                console.error('Failed to fetch providers:', response.status, response.statusText);
            }
        } catch (error) {
            console.error('Error fetching providers:', error);
        } finally {
            setLoading(false);
        }
    };

    const filterAndSortProviders = () => {
        let filtered = [...providers];

        // Apply search filter
        if (searchTerm) {
            filtered = filtered.filter(p =>
                p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                p.phone.includes(searchTerm) ||
                p.district?.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }

        // Apply status filter
        if (filterStatus === 'verified') {
            filtered = filtered.filter(p => p.is_verified);
        } else if (filterStatus === 'pending') {
            filtered = filtered.filter(p => !p.is_verified);
        }

        // Apply sorting
        filtered.sort((a, b) => {
            let aVal: any, bVal: any;

            switch (sortBy) {
                case 'name':
                    aVal = a.name;
                    bVal = b.name;
                    break;
                case 'rating':
                    aVal = parseFloat(a.rating as any) || 0;
                    bVal = parseFloat(b.rating as any) || 0;
                    break;
                case 'jobs':
                    aVal = a.jobs_done;
                    bVal = b.jobs_done;
                    break;
                case 'revenue':
                    aVal = a.stats.total_revenue;
                    bVal = b.stats.total_revenue;
                    break;
                case 'date':
                    aVal = new Date(a.created_at).getTime();
                    bVal = new Date(b.created_at).getTime();
                    break;
                default:
                    aVal = 0;
                    bVal = 0;
            }

            if (sortOrder === 'asc') {
                return aVal > bVal ? 1 : -1;
            } else {
                return aVal < bVal ? 1 : -1;
            }
        });

        setFilteredProviders(filtered);
    };

    const handleVerifyToggle = async (providerId: number, currentStatus: boolean) => {
        setActionLoading(providerId);
        try {
            const response = await fetch('/api/admin/providers', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    action: currentStatus ? 'unverify' : 'verify',
                    providerId
                })
            });

            if (response.ok) {
                await fetchProviders();
            }
        } catch (error) {
            console.error('Error toggling verification:', error);
        } finally {
            setActionLoading(null);
        }
    };

    const handleRemoveProvider = async (providerId: number, providerName: string) => {
        if (!confirm(`আপনি কি নিশ্চিত যে "${providerName}" প্রোভাইডারকে মুছে ফেলতে চান? এই কাজটি পূর্বাবস্থায় ফেরানো যাবে না।`)) {
            return;
        }

        setActionLoading(providerId);
        try {
            const response = await fetch(`/api/admin/providers/${providerId}`, {
                method: 'DELETE'
            });

            if (response.ok) {
                await fetchProviders();
            }
        } catch (error) {
            console.error('Error removing provider:', error);
        } finally {
            setActionLoading(null);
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
            month: 'short',
            day: 'numeric'
        });
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-primary"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/30 to-purple-50/30">
            {/* Header */}
            <div className="bg-gradient-to-r from-brand-primary via-brand-secondary to-purple-600 text-white p-8 rounded-2xl mb-8 shadow-xl">
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                >
                    <h1 className="text-4xl font-bold mb-2">প্রোভাইডার ব্যবস্থাপনা</h1>
                    <p className="text-white/80">সকল প্রোভাইডারদের তথ্য এবং পরিসংখ্যান দেখুন</p>
                </motion.div>
            </div>

            {/* Statistics Cards */}
            {statistics && <ProviderStatsCards statistics={statistics} />}

            {/* Filters and Search */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="bg-white rounded-2xl shadow-lg p-6 mb-6"
            >
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    {/* Search */}
                    <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            🔍 খুঁজুন
                        </label>
                        <input
                            type="text"
                            placeholder="নাম, ফোন বা স্থান দিয়ে খুঁজুন..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-brand-primary focus:border-transparent transition-all"
                        />
                    </div>

                    {/* Status Filter */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            ফিল্টার করুন
                        </label>
                        <select
                            value={filterStatus}
                            onChange={(e) => setFilterStatus(e.target.value as any)}
                            className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-brand-primary focus:border-transparent transition-all"
                        >
                            <option value="all">সকল প্রোভাইডার</option>
                            <option value="verified">যাচাইকৃত</option>
                            <option value="pending">যাচাই বাকি</option>
                        </select>
                    </div>

                    {/* Sort */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            সাজান
                        </label>
                        <div className="flex gap-2">
                            <select
                                value={sortBy}
                                onChange={(e) => setSortBy(e.target.value as any)}
                                className="flex-1 px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-brand-primary focus:border-transparent transition-all"
                            >
                                <option value="date">তারিখ</option>
                                <option value="name">নাম</option>
                                <option value="rating">রেটিং</option>
                                <option value="jobs">কাজ</option>
                                <option value="revenue">আয়</option>
                            </select>
                            <button
                                onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                                className="px-3 py-2.5 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors"
                            >
                                {sortOrder === 'asc' ? '↑' : '↓'}
                            </button>
                        </div>
                    </div>
                </div>

                <div className="mt-4 text-sm text-gray-600">
                    মোট {filteredProviders.length} জন প্রোভাইডার পাওয়া গেছে
                </div>
            </motion.div>

            {/* Content Area */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.3 }}
                className="space-y-6"
            >
                {/* Mobile View: Cards */}
                <div className="md:hidden space-y-4">
                    <AnimatePresence>
                        {filteredProviders.map((provider, index) => (
                            <motion.div
                                key={provider.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -20 }}
                                transition={{ duration: 0.3, delay: index * 0.05 }}
                                className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5"
                            >
                                <div className="flex items-start justify-between mb-4">
                                    <div className="flex items-center gap-3">
                                        {provider.profile_picture ? (
                                            <img
                                                src={provider.profile_picture}
                                                alt={provider.name}
                                                className="w-12 h-12 rounded-full object-cover border-2 border-gray-100"
                                            />
                                        ) : (
                                            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-white font-bold text-lg shadow-sm">
                                                {provider.name.charAt(0)}
                                            </div>
                                        )}
                                        <div>
                                            <h3 className="font-bold text-gray-800">{provider.name}</h3>
                                            <p className="text-sm text-gray-500">{provider.phone}</p>
                                        </div>
                                    </div>
                                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${provider.is_verified
                                        ? 'bg-green-100 text-green-700'
                                        : 'bg-yellow-100 text-yellow-700'
                                        }`}>
                                        {provider.is_verified ? 'যাচাইকৃত' : 'অপেক্ষমান'}
                                    </span>
                                </div>

                                <div className="space-y-3 mb-4">
                                    <div className="flex items-start gap-2 text-sm text-gray-600">
                                        <span className="mt-0.5">📍</span>
                                        <div>
                                            <span className="font-medium text-gray-800">{provider.district}</span>
                                            {provider.address && <span className="text-gray-500 block text-xs">{provider.address}</span>}
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-3 bg-gray-50 p-3 rounded-xl">
                                        <div className="text-center">
                                            <div className="text-xs text-gray-500">রেটিং</div>
                                            <div className="font-bold text-gray-800 flex items-center justify-center gap-1">
                                                <span>⭐</span> {parseFloat(provider.rating as any).toFixed(1)}
                                            </div>
                                        </div>
                                        <div className="text-center border-l border-gray-200">
                                            <div className="text-xs text-gray-500">কাজ</div>
                                            <div className="font-bold text-gray-800">{provider.jobs_done}</div>
                                        </div>
                                        <div className="text-center border-t border-gray-200 pt-2">
                                            <div className="text-xs text-gray-500">আয়</div>
                                            <div className="font-bold text-emerald-600">{formatCurrency(provider.stats.total_revenue)}</div>
                                        </div>
                                        <div className="text-center border-t border-l border-gray-200 pt-2">
                                            <div className="text-xs text-gray-500">সেবা</div>
                                            <div className="font-bold text-blue-600">{provider.stats.services_count}</div>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center justify-between gap-3 pt-3 border-t border-gray-100">
                                    <button
                                        onClick={() => {
                                            setSelectedProvider(provider.id);
                                            setShowDetailModal(true);
                                        }}
                                        className="flex-1 py-2 text-sm font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors"
                                    >
                                        বিস্তারিত
                                    </button>
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => handleVerifyToggle(provider.id, provider.is_verified)}
                                            disabled={actionLoading === provider.id}
                                            className={`p-2 rounded-lg transition-colors ${provider.is_verified
                                                ? 'text-yellow-600 bg-yellow-50 hover:bg-yellow-100'
                                                : 'text-green-600 bg-green-50 hover:bg-green-100'
                                                }`}
                                        >
                                            {actionLoading === provider.id ? (
                                                <div className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
                                            ) : (
                                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                </svg>
                                            )}
                                        </button>
                                        <button
                                            onClick={() => handleRemoveProvider(provider.id, provider.name)}
                                            disabled={actionLoading === provider.id}
                                            className="p-2 text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors"
                                        >
                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                            </svg>
                                        </button>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </div>

                {/* Desktop View: Table */}
                <div className="hidden md:block bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50/50 border-b border-gray-100">
                                <tr>
                                    <th className="text-left py-5 px-6 text-xs font-bold text-gray-500 uppercase tracking-wider">প্রোভাইডার</th>
                                    <th className="text-left py-5 px-6 text-xs font-bold text-gray-500 uppercase tracking-wider">অবস্থান</th>
                                    <th className="text-left py-5 px-6 text-xs font-bold text-gray-500 uppercase tracking-wider">সেবা ও আয়</th>
                                    <th className="text-left py-5 px-6 text-xs font-bold text-gray-500 uppercase tracking-wider">পারফরম্যান্স</th>
                                    <th className="text-left py-5 px-6 text-xs font-bold text-gray-500 uppercase tracking-wider">স্ট্যাটাস</th>
                                    <th className="text-right py-5 px-6 text-xs font-bold text-gray-500 uppercase tracking-wider">কার্যক্রম</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                <AnimatePresence>
                                    {filteredProviders.map((provider, index) => (
                                        <motion.tr
                                            key={provider.id}
                                            initial={{ opacity: 0, x: -20 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            exit={{ opacity: 0, x: 20 }}
                                            transition={{ duration: 0.3, delay: index * 0.05 }}
                                            className="hover:bg-gray-50/50 transition-colors group"
                                        >
                                            {/* Provider Info */}
                                            <td className="py-5 px-6">
                                                <div className="flex items-center gap-4">
                                                    {provider.profile_picture ? (
                                                        <img
                                                            src={provider.profile_picture}
                                                            alt={provider.name}
                                                            className="w-12 h-12 rounded-full object-cover border-2 border-white shadow-sm"
                                                        />
                                                    ) : (
                                                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-white font-bold shadow-sm">
                                                            {provider.name.charAt(0)}
                                                        </div>
                                                    )}
                                                    <div>
                                                        <div className="font-bold text-gray-800 group-hover:text-brand-primary transition-colors">{provider.name}</div>
                                                        <div className="text-sm text-gray-500 font-mono">{provider.phone}</div>
                                                        <div className="text-xs text-gray-400 mt-0.5">{formatDate(provider.created_at)}</div>
                                                    </div>
                                                </div>
                                            </td>

                                            {/* Location */}
                                            <td className="py-5 px-6">
                                                <div className="max-w-[200px]">
                                                    <div className="font-medium text-gray-800">{provider.district || 'N/A'}</div>
                                                    <div className="text-sm text-gray-500 truncate" title={provider.address}>
                                                        {provider.address || '-'}
                                                    </div>
                                                </div>
                                            </td>

                                            {/* Services & Revenue */}
                                            <td className="py-5 px-6">
                                                <div className="space-y-1.5">
                                                    <div className="flex items-center gap-2">
                                                        <span className="px-2.5 py-0.5 bg-blue-50 text-blue-600 rounded-full text-xs font-medium border border-blue-100">
                                                            {provider.stats.services_count} টি সেবা
                                                        </span>
                                                    </div>
                                                    <div className="font-bold text-emerald-600 text-sm">
                                                        {formatCurrency(provider.stats.total_revenue)}
                                                    </div>
                                                </div>
                                            </td>

                                            {/* Performance */}
                                            <td className="py-5 px-6">
                                                <div className="flex items-center gap-4">
                                                    <div className="text-center">
                                                        <div className="flex items-center gap-1 font-bold text-gray-700">
                                                            <span className="text-yellow-400">⭐</span>
                                                            {parseFloat(provider.rating as any).toFixed(1)}
                                                        </div>
                                                        <div className="text-[10px] text-gray-400 uppercase tracking-wide">রেটিং</div>
                                                    </div>
                                                    <div className="w-px h-8 bg-gray-100"></div>
                                                    <div className="text-center">
                                                        <div className="font-bold text-gray-700">{provider.jobs_done}</div>
                                                        <div className="text-[10px] text-gray-400 uppercase tracking-wide">কাজ</div>
                                                    </div>
                                                </div>
                                            </td>

                                            {/* Status */}
                                            <td className="py-5 px-6">
                                                <span className={`px-3 py-1 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 ${provider.is_verified
                                                    ? 'bg-green-50 text-green-700 border border-green-100'
                                                    : 'bg-yellow-50 text-yellow-700 border border-yellow-100'
                                                    }`}>
                                                    <span className={`w-1.5 h-1.5 rounded-full ${provider.is_verified ? 'bg-green-500' : 'bg-yellow-500'}`}></span>
                                                    {provider.is_verified ? 'যাচাইকৃত' : 'অপেক্ষমান'}
                                                </span>
                                            </td>

                                            {/* Actions */}
                                            <td className="py-5 px-6 text-right">
                                                <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <button
                                                        onClick={() => {
                                                            setSelectedProvider(provider.id);
                                                            setShowDetailModal(true);
                                                        }}
                                                        className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                                                        title="বিস্তারিত দেখুন"
                                                    >
                                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                        </svg>
                                                    </button>

                                                    <button
                                                        onClick={() => handleVerifyToggle(provider.id, provider.is_verified)}
                                                        disabled={actionLoading === provider.id}
                                                        className={`p-2 rounded-lg transition-all ${provider.is_verified
                                                            ? 'text-gray-500 hover:text-yellow-600 hover:bg-yellow-50'
                                                            : 'text-gray-500 hover:text-green-600 hover:bg-green-50'
                                                            } disabled:opacity-50`}
                                                        title={provider.is_verified ? 'যাচাই বাতিল করুন' : 'যাচাই করুন'}
                                                    >
                                                        {actionLoading === provider.id ? (
                                                            <div className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
                                                        ) : (
                                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                            </svg>
                                                        )}
                                                    </button>

                                                    <button
                                                        onClick={() => handleRemoveProvider(provider.id, provider.name)}
                                                        disabled={actionLoading === provider.id}
                                                        className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all disabled:opacity-50"
                                                        title="মুছে ফেলুন"
                                                    >
                                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                        </svg>
                                                    </button>
                                                </div>
                                            </td>
                                        </motion.tr>
                                    ))}
                                </AnimatePresence>
                            </tbody>
                        </table>

                        {filteredProviders.length === 0 && (
                            <div className="text-center py-16 text-gray-500">
                                <div className="text-6xl mb-4 opacity-20">🔍</div>
                                <p className="text-lg font-medium">কোনো প্রোভাইডার পাওয়া যায়নি</p>
                                <p className="text-sm text-gray-400 mt-1">আপনার সার্চ বা ফিল্টার পরিবর্তন করে আবার চেষ্টা করুন</p>
                            </div>
                        )}
                    </div>
                </div>
            </motion.div>

            {/* Provider Detail Modal */}
            <ProviderDetailModal
                providerId={selectedProvider}
                isOpen={showDetailModal}
                onClose={() => {
                    setShowDetailModal(false);
                    setSelectedProvider(null);
                }}
                onRefresh={fetchProviders}
            />
        </div>
    );
}
