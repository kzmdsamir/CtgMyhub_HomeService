'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';

const menuItems = [
    { name: 'ওভারভিউ', path: '/dashboard/admin', icon: '📊' },
    { name: 'ব্যবহারকারী', path: '/dashboard/admin/users', icon: '👥' },
    { name: 'প্রোভাইডার', path: '/dashboard/admin/providers', icon: '🔧' },
    { name: 'বুকিং', path: '/dashboard/admin/bookings', icon: '📅' },
    { name: 'সেটিংস', path: '/dashboard/admin/settings', icon: '⚙️' },
];

export default function AdminSidebar({ mobileOpen, setMobileOpen }: { mobileOpen: boolean; setMobileOpen: (open: boolean) => void }) {
    const pathname = usePathname();

    return (
        <>
            {/* Mobile Overlay */}
            {mobileOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-40 md:hidden"
                    onClick={() => setMobileOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside className={`
        fixed md:static top-0 left-0 z-50
        w-64 bg-white text-brand-text min-h-screen p-6 flex flex-col shadow-xl border-r border-gray-100
        transition-transform duration-300 ease-in-out
        ${mobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}>
                <div className="mb-8 flex items-center justify-between">
                    <div className="md:hidden">
                        <h1 className="text-2xl font-bold bg-gradient-to-r from-brand-primary to-brand-secondary bg-clip-text text-transparent">
                            MyCtgHub
                        </h1>
                        <p className="text-xs text-gray-500 font-medium tracking-wider uppercase mt-1">Admin Panel</p>
                    </div>
                    <button
                        onClick={() => setMobileOpen(false)}
                        className="md:hidden p-2 text-gray-500 hover:bg-gray-100 rounded-lg"
                    >
                        ✕
                    </button>
                </div>

                <nav className="flex-1">
                    <ul className="space-y-2">
                        {menuItems.map((item) => {
                            const isActive = pathname === item.path;
                            return (
                                <li key={item.path}>
                                    <Link
                                        href={item.path}
                                        onClick={() => setMobileOpen(false)}
                                        className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${isActive
                                            ? 'bg-brand-primary text-white shadow-lg shadow-brand-primary/30'
                                            : 'text-gray-600 hover:bg-gray-50 hover:text-brand-primary'
                                            }`}
                                    >
                                        <span className={`text-xl transition-transform duration-200 ${isActive ? 'scale-110' : 'group-hover:scale-110'}`}>
                                            {item.icon}
                                        </span>
                                        <span className="font-medium">{item.name}</span>
                                    </Link>
                                </li>
                            );
                        })}
                    </ul>
                </nav>

                <div className="mt-auto pt-6 border-t border-gray-100">
                    <Link
                        href="/"
                        className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-600 hover:bg-red-50 hover:text-red-600 transition-colors"
                    >
                        <span className="text-xl">🏠</span>
                        <span className="font-medium">হোমপেজে যান</span>
                    </Link>
                </div>
            </aside>
        </>
    );
}
