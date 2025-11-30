'use client';

import { motion } from 'framer-motion';

interface StatCardProps {
    title: string;
    value: number | string;
    icon: string;
    gradient: string;
    delay?: number;
}

function StatCard({ title, value, icon, gradient, delay = 0 }: StatCardProps) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay }}
            className={`relative overflow-hidden rounded-2xl p-6 shadow-lg ${gradient} text-white`}
        >
            <div className="absolute top-0 right-0 -mt-4 -mr-4 h-24 w-24 rounded-full bg-white/10 blur-2xl"></div>
            <div className="relative z-10">
                <div className="flex items-center justify-between mb-4">
                    <span className="text-4xl">{icon}</span>
                    <div className="h-12 w-12 rounded-full bg-white/20 flex items-center justify-center backdrop-blur-sm">
                        <span className="text-2xl">{icon}</span>
                    </div>
                </div>
                <h3 className="text-sm font-medium opacity-90 mb-1">{title}</h3>
                <p className="text-3xl font-bold">{value}</p>
            </div>
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-white/0 via-white/50 to-white/0"></div>
        </motion.div>
    );
}

interface ProviderStatsCardsProps {
    statistics: {
        total_providers: number;
        verified_providers: number;
        pending_verifications: number;
        total_jobs_completed: number;
        total_revenue: number;
        active_bookings: number;
    };
}

export default function ProviderStatsCards({ statistics }: ProviderStatsCardsProps) {
    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('bn-BD', {
            style: 'currency',
            currency: 'BDT',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(amount);
    };

    const stats = [
        {
            title: 'মোট প্রোভাইডার',
            value: statistics.total_providers,
            icon: '👥',
            gradient: 'bg-gradient-to-br from-blue-500 to-blue-700'
        },
        {
            title: 'যাচাইকৃত',
            value: statistics.verified_providers,
            icon: '✓',
            gradient: 'bg-gradient-to-br from-green-500 to-green-700'
        },
        {
            title: 'যাচাই বাকি',
            value: statistics.pending_verifications,
            icon: '⏳',
            gradient: 'bg-gradient-to-br from-yellow-500 to-orange-600'
        },
        {
            title: 'সম্পন্ন কাজ',
            value: statistics.total_jobs_completed,
            icon: '✅',
            gradient: 'bg-gradient-to-br from-purple-500 to-purple-700'
        },
        {
            title: 'মোট আয়',
            value: formatCurrency(statistics.total_revenue),
            icon: '💰',
            gradient: 'bg-gradient-to-br from-emerald-500 to-teal-700'
        },
        {
            title: 'চলমান বুকিং',
            value: statistics.active_bookings,
            icon: '📋',
            gradient: 'bg-gradient-to-br from-pink-500 to-rose-700'
        }
    ];

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6 mb-8">
            {stats.map((stat, index) => (
                <StatCard
                    key={stat.title}
                    title={stat.title}
                    value={stat.value}
                    icon={stat.icon}
                    gradient={stat.gradient}
                    delay={index * 0.1}
                />
            ))}
        </div>
    );
}
