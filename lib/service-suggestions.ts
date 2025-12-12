import {
    Sparkles,
    Zap,
    Wrench,
    Thermometer,
    Truck,
    PaintBucket,
    Hammer,
    Scissors,
    Home,
    Monitor,
    Droplet
} from 'lucide-react';

export interface ServiceSuggestion {
    name: string;
    icon: any; // Lucide icon component
    defaultPrice?: number;
    defaultMinHours?: number;
}

// Map of Service Name (or Category keywords) to Suggestions
export const SERVICE_SUGGESTIONS: Record<string, ServiceSuggestion[]> = {
    // CLEANING / HOUSE KEEPING
    'House Keeper': [
        { name: 'Full Home Deep Cleaning', icon: Sparkles, defaultPrice: 2000, defaultMinHours: 4 },
        { name: 'Kitchen Deep Cleaning', icon: Sparkles, defaultPrice: 1000, defaultMinHours: 2 },
        { name: 'Bathroom Cleaning', icon: Droplet, defaultPrice: 500, defaultMinHours: 1 },
        { name: 'Sofa & Carpet Cleaning', icon: Home, defaultPrice: 800, defaultMinHours: 2 },
        { name: 'Water Tank Cleaning', icon: Droplet, defaultPrice: 1500, defaultMinHours: 2 },
        { name: 'Window & Glass Cleaning', icon: Sparkles, defaultPrice: 400, defaultMinHours: 1 },
    ],
    'Cleaning': [
        { name: 'Full Home Deep Cleaning', icon: Sparkles, defaultPrice: 2000, defaultMinHours: 4 },
        { name: 'Kitchen Deep Cleaning', icon: Sparkles, defaultPrice: 1000, defaultMinHours: 2 },
        { name: 'Bathroom Cleaning', icon: Droplet, defaultPrice: 500, defaultMinHours: 1 },
        { name: 'Sofa & Carpet Cleaning', icon: Home, defaultPrice: 800, defaultMinHours: 2 },
    ],

    // ELECTRICAL
    'Electrician': [
        { name: 'Fan Repair & Installation', icon: Zap, defaultPrice: 300, defaultMinHours: 1 },
        { name: 'Switchboard Repair', icon: Zap, defaultPrice: 200, defaultMinHours: 1 },
        { name: 'House Wiring Installation', icon: Zap, defaultPrice: 500, defaultMinHours: 2 },
        { name: 'Circuit Breaker/Fuse Repair', icon: Zap, defaultPrice: 400, defaultMinHours: 1 },
        { name: 'Light & Bulb Installation', icon: Zap, defaultPrice: 150, defaultMinHours: 1 },
    ],

    // PLUMBING
    'Plumber': [
        { name: 'Pipe Leakage Repair', icon: Wrench, defaultPrice: 400, defaultMinHours: 1 },
        { name: 'Tap & Basin Installation', icon: Wrench, defaultPrice: 300, defaultMinHours: 1 },
        { name: 'Water Pump Repair', icon: Wrench, defaultPrice: 800, defaultMinHours: 2 },
        { name: 'Drain Blockage Removal', icon: Wrench, defaultPrice: 500, defaultMinHours: 1 },
        { name: 'Geyser Installation/Repair', icon: Thermometer, defaultPrice: 1000, defaultMinHours: 2 },
    ],

    // AC REPAIR
    'AC Repair': [
        { name: 'AC Master Service', icon: Thermometer, defaultPrice: 1200, defaultMinHours: 2 },
        { name: 'AC Jet Wash', icon: Thermometer, defaultPrice: 800, defaultMinHours: 1 },
        { name: 'AC Gas Refill', icon: Thermometer, defaultPrice: 2500, defaultMinHours: 1 },
        { name: 'AC Installation/Uninstallation', icon: Wrench, defaultPrice: 1500, defaultMinHours: 2 },
    ],

    // PAINTING
    'Painter': [
        { name: 'Interior Wall Painting', icon: PaintBucket, defaultPrice: 15, defaultMinHours: 8 }, // Price per sqft often, but simplified here
        { name: 'Exterior Painting', icon: PaintBucket, defaultPrice: 20, defaultMinHours: 8 },
        { name: 'Wood/Furniture Polishing', icon: PaintBucket, defaultPrice: 500, defaultMinHours: 4 },
    ],

    // ELECTRONICS
    'Electronics': [
        { name: 'TV Repair', icon: Monitor, defaultPrice: 800, defaultMinHours: 1 },
        { name: 'Refrigerator Repair', icon: Wrench, defaultPrice: 1000, defaultMinHours: 1 },
        { name: 'Washing Machine Repair', icon: Wrench, defaultPrice: 1000, defaultMinHours: 1 },
        { name: 'Microwave Oven Repair', icon: Zap, defaultPrice: 600, defaultMinHours: 1 },
    ],

    // SHIFTING
    'Home Shifting': [
        { name: 'Full House Shifting', icon: Truck, defaultPrice: 5000, defaultMinHours: 4 },
        { name: 'Bachelor/Single Room Move', icon: Truck, defaultPrice: 2000, defaultMinHours: 2 },
        { name: 'Office Shifting', icon: Truck, defaultPrice: 8000, defaultMinHours: 6 },
        { name: 'Pick-up Truck Rental', icon: Truck, defaultPrice: 1500, defaultMinHours: 2 },
    ]
};

export const getSuggestionsForService = (serviceName: string): ServiceSuggestion[] => {
    // Direct match
    if (SERVICE_SUGGESTIONS[serviceName]) {
        return SERVICE_SUGGESTIONS[serviceName];
    }

    // Keyword match
    const lowerName = serviceName.toLowerCase();
    if (lowerName.includes('clean') || lowerName.includes('house keep')) return SERVICE_SUGGESTIONS['Cleaning'];
    if (lowerName.includes('electric')) return SERVICE_SUGGESTIONS['Electrician'];
    if (lowerName.includes('plumb')) return SERVICE_SUGGESTIONS['Plumber'];
    if (lowerName.includes('ac ') || lowerName.includes('cooling')) return SERVICE_SUGGESTIONS['AC Repair'];
    if (lowerName.includes('paint')) return SERVICE_SUGGESTIONS['Painter'];
    if (lowerName.includes('shift') || lowerName.includes('move')) return SERVICE_SUGGESTIONS['Home Shifting'];

    // Default fallback (Generic)
    return [
        { name: 'General Service', icon: Wrench, defaultPrice: 0, defaultMinHours: 1 },
        { name: 'Consultation', icon: Monitor, defaultPrice: 0, defaultMinHours: 1 },
        { name: 'Repair & Maintenance', icon: Hammer, defaultPrice: 0, defaultMinHours: 1 },
    ];
};
