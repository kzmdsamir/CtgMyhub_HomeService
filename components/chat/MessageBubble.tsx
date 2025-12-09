import { format } from 'date-fns';
import { enUS } from 'date-fns/locale';

interface ChatMessage {
    id: string;
    senderId: number;
    content: string;
    createdAt?: string;
    attachments?: any[];
    status?: string;
}

interface MessageBubbleProps {
    message: ChatMessage;
    isOwn: boolean;
}

export default function MessageBubble({ message, isOwn }: MessageBubbleProps) {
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
        <div className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[70%] ${isOwn ? 'bg-brand-primary text-white' : 'bg-gray-100 text-gray-800'} rounded-lg p-3 shadow-sm`}>
                <p className="text-sm whitespace-pre-wrap break-words">{message.content}</p>
                {message.attachments && message.attachments.length > 0 && (
                    <div className="mt-2 space-y-1">
                        {message.attachments.map((att: any, idx: number) => (
                            <a key={idx} href={att.url} target="_blank" rel="noopener noreferrer" className={`text-xs ${isOwn ? 'text-blue-200' : 'text-blue-600'} underline`}>
                                {att.name || 'Attachment'}
                            </a>
                        ))}
                    </div>
                )}
                <span className={`text-xs ${isOwn ? 'text-blue-100' : 'text-gray-400'} mt-1 block`}>
                    {formatTime(message.createdAt)}
                </span>
            </div>
        </div>
    );
}
