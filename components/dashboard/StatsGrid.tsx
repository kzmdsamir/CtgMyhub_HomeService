import { Calendar, CheckCircle, Clock, DollarSign } from 'lucide-react';
import StatCard from './StatCard';

interface StatsGridProps {
    stats: {
        totalBookings: number;
        activeBookings: number;
        completedBookings: number;
        totalSpent: number;
    };
    role?: 'consumer' | 'provider';
}

export default function StatsGrid({ stats, role = 'consumer' }: StatsGridProps) {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <StatCard
                label="Total Bookings"
                value={stats.totalBookings}
                icon={Calendar}
                color="blue"
                trend={{ value: 12, isPositive: true }}
            />
            <StatCard
                label={role === 'consumer' ? 'Total Spent' : 'Total Revenue'}
                value={`৳${stats.totalSpent.toLocaleString()}`}
                icon={DollarSign}
                color="green"
                trend={{ value: 8, isPositive: true }}
            />
            <StatCard
                label="Active"
                value={stats.activeBookings}
                icon={Clock}
                color="orange"
            />
            <StatCard
                label="Completed"
                value={stats.completedBookings}
                icon={CheckCircle}
                color="purple"
                trend={{ value: 4, isPositive: true }}
            />
        </div>
    );
}
