'use client';

import Sidebar from '@/components/dashboard/Sidebar';
import { usePathname } from 'next/navigation';

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const pathname = usePathname();

    // Exclude Sidebar for Admin and Provider specific pages to prevent conflicts
    const isExcluded = pathname?.startsWith('/dashboard/admin') || pathname?.startsWith('/dashboard/provider');

    if (isExcluded) {
        return <>{children}</>;
    }

    return (
        <div className="flex min-h-[calc(100vh-5rem)] bg-gray-50">
            <Sidebar />
            <main className="flex-1 p-8 overflow-y-auto">
                <div className="max-w-7xl mx-auto">
                    {children}
                </div>
            </main>
        </div>
    );
}
