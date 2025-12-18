
/**
 * Normalizes a Bangladesh phone number to the E.164 format (+880...)
 * Handles inputs like:
 * - 01712345678 -> +8801712345678
 * - 8801712345678 -> +8801712345678
 * - +8801712345678 -> +8801712345678
 * - 1712345678 -> +8801712345678
 */
export function normalizeBdPhone(phone: string): string {
    // Remove any non-digit characters (spaces, dashes, parens) except leading +
    let cleaned = phone.replace(/[^\d+]/g, '');

    // If it starts with +, ensure it has 880
    if (cleaned.startsWith('+')) {
        if (cleaned.startsWith('+880')) {
            return cleaned;
        }
        // If user typed +017..., fix it
        if (cleaned.startsWith('+01')) {
            return '+880' + cleaned.substring(3);
        }
        return cleaned; // Return as is if it's some other country code (future proofing)
    }

    // Handle 880... (without +)
    if (cleaned.startsWith('880')) {
        return '+' + cleaned;
    }

    // Handle 01... (local format)
    if (cleaned.startsWith('01')) {
        return '+880' + cleaned.substring(1);
    }

    // Handle 17... (without 0)
    if (cleaned.startsWith('1') && cleaned.length === 10) {
        return '+880' + cleaned;
    }

    // Default fallback (just add +880 if it seems strictly numeric and short?)
    // Better to return as-is if pattern doesn't match to avoid corrupting valid non-BD numbers if extended later.
    // But for now, user asked for BD-only optimization.
    return cleaned.startsWith('0') ? '+880' + cleaned.substring(1) : '+880' + cleaned;
}
