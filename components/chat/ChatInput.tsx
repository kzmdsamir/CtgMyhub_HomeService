import { useState, useRef } from 'react';
import { Send, Paperclip } from 'lucide-react';

interface ChatInputProps {
    onSendMessage: (content: string, attachments?: any[]) => void;
    onTyping?: () => void;
    disabled?: boolean;
}

export default function ChatInput({ onSendMessage, onTyping, disabled = false }: ChatInputProps) {
    const [content, setContent] = useState('');
    const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

    const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        setContent(e.target.value);

        // Optional typing indicator
        if (onTyping) {
            onTyping();
        }

        // Clear existing timeout
        if (typingTimeoutRef.current) {
            clearTimeout(typingTimeoutRef.current);
        }
    };

    const handleSend = () => {
        if (!content.trim() || disabled) return;

        onSendMessage(content.trim());
        setContent('');

        if (typingTimeoutRef.current) {
            clearTimeout(typingTimeoutRef.current);
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    return (
        <div className="flex items-end gap-2">
            <button
                type="button"
                className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
                title="Attach file (Not implemented yet)"
                disabled
            >
                <Paperclip className="w-5 h-5" />
            </button>

            <div className="flex-1 relative">
                <textarea
                    value={content}
                    onChange={handleChange}
                    onKeyDown={handleKeyDown}
                    placeholder="Type a message..."
                    rows={1}
                    disabled={disabled}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-brand-primary focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                />
            </div>

            <button
                type="button"
                onClick={handleSend}
                disabled={!content.trim() || disabled}
                className="p-2 bg-brand-primary text-white rounded-lg hover:bg-brand-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
                <Send className="w-5 h-5" />
            </button>
        </div>
    );
}
