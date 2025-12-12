'use client';

import { useState, useRef, useEffect } from 'react';
import { Search, Plus, Check } from 'lucide-react';
import { ServiceSuggestion, getSuggestionsForService } from '@/lib/service-suggestions';

interface SubcategoryAutocompleteProps {
    serviceName: string;
    value: string;
    onChange: (value: string, suggestion?: ServiceSuggestion) => void;
    placeholder?: string;
    className?: string;
}

export default function SubcategoryAutocomplete({
    serviceName,
    value,
    onChange,
    placeholder = "Type to search...",
    className
}: SubcategoryAutocompleteProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [suggestions, setSuggestions] = useState<ServiceSuggestion[]>([]);
    const containerRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        // Load initial suggestions based on service name
        setSuggestions(getSuggestionsForService(serviceName));
    }, [serviceName]);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleFocus = () => {
        setIsOpen(true);
        // Refresh suggestions on focus if empty or just to be safe
        const all = getSuggestionsForService(serviceName);
        if (!value) {
            setSuggestions(all);
        } else {
            // Filter based on current value
            const filtered = all.filter(s => s.name.toLowerCase().includes(value.toLowerCase()));
            setSuggestions(filtered);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newValue = e.target.value;
        onChange(newValue); // Update parent state immediately
        setIsOpen(true);

        const all = getSuggestionsForService(serviceName);
        const filtered = all.filter(s => s.name.toLowerCase().includes(newValue.toLowerCase()));
        setSuggestions(filtered);
    };

    const handleSelect = (suggestion: ServiceSuggestion) => {
        onChange(suggestion.name, suggestion);
        setIsOpen(false);
    };

    return (
        <div className={`relative ${className}`} ref={containerRef}>
            <div className="relative">
                <input
                    ref={inputRef}
                    type="text"
                    value={value}
                    onChange={handleChange}
                    onFocus={handleFocus}
                    placeholder={placeholder}
                    className="w-full bg-white border border-gray-300 rounded-lg pl-10 pr-4 py-2 text-gray-900 text-sm focus:border-brand-primary focus:ring-1 focus:ring-brand-primary outline-none transition-all shadow-sm"
                />
                <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
            </div>

            {isOpen && (
                <div className="absolute z-50 w-full mt-2 bg-white rounded-lg shadow-xl border border-gray-100 max-h-60 overflow-y-auto animate-slide-up">
                    {suggestions.length > 0 ? (
                        <div className="py-1">
                            <div className="px-3 py-2 text-xs font-semibold text-gray-400 uppercase tracking-wider bg-gray-50/50">
                                Suggestions
                            </div>
                            {suggestions.map((suggestion, idx) => {
                                const Icon = suggestion.icon;
                                return (
                                    <button
                                        key={idx}
                                        type="button"
                                        onClick={() => handleSelect(suggestion)}
                                        className="w-full flex items-center gap-3 px-3 py-2.5 hover:bg-brand-primary/5 transition-colors group text-left"
                                    >
                                        <div className="w-8 h-8 rounded-full bg-brand-primary/10 flex items-center justify-center text-brand-primary group-hover:bg-brand-primary group-hover:text-white transition-colors">
                                            <Icon className="w-4 h-4" />
                                        </div>
                                        <div className="flex-1">
                                            <div className="text-sm font-medium text-gray-700 group-hover:text-brand-primary">
                                                {suggestion.name}
                                            </div>
                                            {suggestion.defaultPrice && (
                                                <div className="text-xs text-gray-400">
                                                    Est. ৳{suggestion.defaultPrice}
                                                </div>
                                            )}
                                        </div>
                                        {value === suggestion.name && (
                                            <Check className="w-4 h-4 text-brand-primary" />
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                    ) : (
                        value && (
                            <div className="p-3 text-center">
                                <p className="text-sm text-gray-500 mb-2">No standard subcategories match "{value}"</p>
                                <button
                                    type="button"
                                    onClick={() => setIsOpen(false)}
                                    className="text-brand-primary text-sm font-semibold hover:underline flex items-center justify-center gap-1 mx-auto"
                                >
                                    <Plus className="w-4 h-4" /> Use custom name
                                </button>
                            </div>
                        )
                    )}
                </div>
            )}
        </div>
    );
}
