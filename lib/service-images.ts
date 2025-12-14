export const getServiceImage = (serviceName: string): string => {
    const normalized = serviceName.toLowerCase();

    if (normalized.includes('clean') && normalized.includes('bathroom')) return '/images/services/bathroom-cleaning.png';
    if (normalized.includes('clean')) return '/images/services/full-home-cleaning.png';
    if (normalized.includes('electric')) return '/images/services/electrical-work.png';
    if (normalized.includes('ac') || normalized.includes('air cond')) return '/images/services/ac-repair.png';
    if (normalized.includes('paint')) return '/images/services/painting.png';

    // Fallback to a default if needed, or return empty string
    return '';
};
