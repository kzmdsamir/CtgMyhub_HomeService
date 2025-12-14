import { useEffect, useState } from 'react';
import { Plus, Bell } from 'lucide-react';
import Link from 'next/link';

interface DashboardHeaderProps {
    title: string;
    subtitle?: string;
    role?: 'consumer' | 'provider' | 'admin';
}

export default function DashboardHeader({ title, subtitle, role = 'consumer' }: DashboardHeaderProps) {
    const [pendingCount, setPendingCount] = useState(0);

    useEffect(() => {
        if (role === 'provider') {
            fetchPendingBookings();
        }
    }, [role]);

    const fetchPendingBookings = async () => {
        try {
            const response = await fetch('/api/bookings?status=requested');
            if (response.ok) {
                const data = await response.json();
                setPendingCount(data.bookings?.length || 0);
            }
        } catch (error) {
            console.error('Error fetching pending bookings:', error);
        }
    };

    return (
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            <div>
                <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
                {subtitle && <p className="text-gray-500 mt-1">{subtitle}</p>}
            </div>

            <div className="flex items-center gap-4">
                {role === 'provider' && pendingCount > 0 && (
                    <Link href="/dashboard/bookings" className="relative block cursor-pointer transition-transform active:scale-95">
                        <div className="flex items-center gap-2 px-4 py-2 bg-yellow-100 text-yellow-800 rounded-lg border border-yellow-200 animate-pulse hover:bg-yellow-50">
                            <Bell className="w-5 h-5" />
                            <span className="font-semibold">{pendingCount} New Booking{pendingCount > 1 ? 's' : ''}</span>
                        </div>
                        <span className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center border-2 border-white">
                            {pendingCount}
                        </span>
                    </Link>
                )}

                {role === 'consumer' && (
                    <Link
                        href="/search"
                        className="inline-flex items-center justify-center px-4 py-2 bg-primary text-white text-sm font-medium rounded-lg hover:bg-primary/90 transition-colors shadow-sm"
                    >
                        <Plus className="w-4 h-4 mr-2" />
                        Book New Service
                    </Link>
                )}

                {role === 'provider' && (
                    <Link
                        href="/dashboard/services/new"
                        className="inline-flex items-center justify-center px-4 py-2 bg-primary text-white text-sm font-medium rounded-lg hover:bg-primary/90 transition-colors shadow-sm"
                    >
                        <Plus className="w-4 h-4 mr-2" />
                        Add Service
                    </Link>
                )}
            </div>
        </div>
    );
}
