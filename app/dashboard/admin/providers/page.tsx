'use client';

import { useEffect, useState } from 'react';

export default function AdminProvidersPage() {
    const [providers, setProviders] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchProviders();
    }, []);

    const fetchProviders = async () => {
        try {
            const response = await fetch('/api/admin/providers');
            if (response.ok) {
                const data = await response.json();
                setProviders(data.providers || []);
            }
        } catch (error) {
            console.error('Error fetching providers:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return <div className="flex items-center justify-center h-96">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-primary"></div>
        </div>;
    }

    return (
        <div>
            <h1 className="text-3xl font-bold text-brand-text mb-6">প্রোভাইডার ব্যবস্থাপনা</h1>

            <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-gray-200">
                                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">ID</th>
                                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Name</th>
                                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Phone</th>
                                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Rating</th>
                                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Jobs Done</th>
                                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Verified</th>
                            </tr>
                        </thead>
                        <tbody>
                            {providers.map((provider) => (
                                <tr key={provider.id} className="border-b border-gray-100 hover:bg-gray-50">
                                    <td className="py-3 px-4 text-sm">#{provider.id}</td>
                                    <td className="py-3 px-4 text-sm">{provider.name}</td>
                                    <td className="py-3 px-4 text-sm">{provider.phone}</td>
                                    <td className="py-3 px-4 text-sm">⭐ {provider.rating || 0}</td>
                                    <td className="py-3 px-4 text-sm">{provider.jobs_done || 0}</td>
                                    <td className="py-3 px-4">
                                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${provider.is_verified ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                                            }`}>
                                            {provider.is_verified ? 'Verified' : 'Pending'}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
