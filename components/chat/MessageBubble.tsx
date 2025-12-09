import { format } from 'date-fns';
import { enUS } from 'date-fns/locale';

interface ChatMessage {
    id: string;
    senderId: number;
    senderName?: string;
    content: string;
    createdAt?: string;
    attachments?: any[];
    status?: string;
}

interface MessageBubbleProps {
    message: ChatMessage;
    isOwn: boolean;
    showSenderName?: boolean;
}

export default function MessageBubble({ message, isOwn, showSenderName = true }: MessageBubbleProps) {
    const formatTime = (timestamp?: string) => {
        if (!timestamp) return 'Just now';
        try {
            const date = new Date(timestamp);
            if (isNaN(date.getTime())) return 'Just now';
            return format(date, 'p', { locale: enUS });
        } catch {
            return 'Just now';
        }
    };

    return (
        <div className={`flex flex-col ${isOwn ? 'items-end' : 'items-start'} mb-4`}>
            {/* Sender Name (only for non-own messages) */}
            {!isOwn && showSenderName && message.senderName && (
                <div className="text-xs text-gray-500 font-medium mb-1 px-3">
                    {message.senderName}
                </div>
            )}

            <div className={`max-w-[70%] ${isOwn ? 'bg-brand-primary text-white' : 'bg-white border border-gray-200 text-gray-800'} rounded-2xl px-4 py-2.5 shadow-sm`}>
                <p className="text-sm whitespace-pre-wrap break-words leading-relaxed">{message.content}</p>

                {message.attachments && message.attachments.length > 0 && (
                    <div className="mt-2 space-y-1">
                        {message.attachments.map((att: any, idx: number) => (
                            <a
                                key={idx}
                                href={att.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={`text-xs ${isOwn ? 'text-blue-200' : 'text-blue-600'} underline block`}
                            >
                                📎 {att.name || 'Attachment'}
                            </a>
                        ))}
                    </div>
                )}

                <div className={`text-[10px] ${isOwn ? 'text-blue-100' : 'text-gray-400'} mt-1 text-right`}>
                    {formatTime(message.createdAt)}
                </div>
            </div>
        </div>
    );
}
