'use client';

import { useSession } from 'next-auth/react';

export default function ProfilePage() {
    const { data: session } = useSession();

    return (
        <div className="max-w-2xl mx-auto">
            <h1 className="text-2xl font-bold text-gray-900 mb-6">My Profile</h1>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                <div className="flex items-center space-x-4 mb-6">
                    <div className="h-20 w-20 rounded-full bg-primary/10 flex items-center justify-center text-primary text-2xl font-bold">
                        {session?.user?.name?.charAt(0).toUpperCase()}
                    </div>
                    <div>
                        <h2 className="text-xl font-bold text-gray-900">{session?.user?.name}</h2>
                        <p className="text-gray-500 capitalize">{(session?.user as any)?.role}</p>
                    </div>
                </div>

                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-500 mb-1">Phone Number</label>
                        <div className="p-3 bg-gray-50 rounded-lg text-gray-900">
                            {session?.user?.email}
                        </div>
                    </div>

                    {/* Add more profile fields here as needed */}
                </div>
            </div>
        </div>
    );
}
