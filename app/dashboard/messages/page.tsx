import ChatDashboard from '@/components/chat/ChatDashboard';

export default function MessagesPage() {
    return (
        <div className="h-[calc(100vh-100px)]">
            <h1 className="text-2xl font-bold mb-6">Messages</h1>
            <ChatDashboard />
        </div>
    );
}
