'use client';

import ChatDashboard from '@/components/chat/ChatDashboard';
import { useSearchParams } from 'next/navigation';
import { UnreadMessagesProvider } from '@/contexts/UnreadMessagesContext';

export default function MessagesPage() {
    const searchParams = useSearchParams();
    const bookingId = searchParams.get('booking') ? parseInt(searchParams.get('booking')!) : undefined;

    return (
        <UnreadMessagesProvider>
            <div className="h-[calc(100vh-80px)] md:h-auto md:min-h-[600px] w-full">
                <ChatDashboard />
            </div>
        </UnreadMessagesProvider>
    );
}
