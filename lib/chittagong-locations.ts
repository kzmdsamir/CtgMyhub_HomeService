export const CHITTAGONG_AREAS = [
    "আগ্রাবাদ", "জামালখান", "নিউ মার্কেট", "খুলশী", "হালিশহর", "বহদ্দারহাট", "খাতুনগঞ্জ",
    "চকবাজার", "জিইসি মোড়", "নাসিরাবাদ", "লালখান বাজার", "পাহাড়তলী", "ওয়াসা", "বন্দর এলাকা",
    "কাট্টলি", "চৌমুহনী", "মহেশখালী পাড়া", "তেলপোল", "কর্নফুলী"
];

export const CHITTAGONG_UPAZILAS = [
    "হাটহাজারী", "পটিয়া", "সীতাকুণ্ড", "মীরসরাই", "রাঙ্গুনিয়া", "রাউজান",
    "বাঁশখালী", "আনোয়ারা", "সাতকানিয়া", "চন্দনাইশ", "লোহাগাড়া", "বোয়ালখালী"
];

export interface Location {
    division: string;
    district: string;
    area: string;
    type: 'City' | 'Upazila';
    lat: number;
    lng: number;
}

// Chittagong areas with specific coordinates based on actual geography
const CITY_LOCATIONS: Location[] = [
    { division: 'Chittagong', district: 'Chittagong', area: 'আগ্রাবাদ', type: 'City', lat: 22.3280, lng: 91.8100 },
    { division: 'Chittagong', district: 'Chittagong', area: 'জামালখান', type: 'City', lat: 22.3450, lng: 91.8250 },
    { division: 'Chittagong', district: 'Chittagong', area: 'নিউ মার্কেট', type: 'City', lat: 22.3340, lng: 91.8346 },
    { division: 'Chittagong', district: 'Chittagong', area: 'খুলশী', type: 'City', lat: 22.3438, lng: 91.8101 },
    { division: 'Chittagong', district: 'Chittagong', area: 'হালিশহর', type: 'City', lat: 22.2900, lng: 91.8100 },
    { division: 'Chittagong', district: 'Chittagong', area: 'বহদ্দারহাট', type: 'City', lat: 22.3400, lng: 91.8400 },
    { division: 'Chittagong', district: 'Chittagong', area: 'খাতুনগঞ্জ', type: 'City', lat: 22.3380, lng: 91.8320 },
    { division: 'Chittagong', district: 'Chittagong', area: 'চকবাজার', type: 'City', lat: 22.3450, lng: 91.8300 },
    { division: 'Chittagong', district: 'Chittagong', area: 'জিইসি মোড়', type: 'City', lat: 22.3595, lng: 91.8340 },
    { division: 'Chittagong', district: 'Chittagong', area: 'নাসিরাবাদ', type: 'City', lat: 22.3640, lng: 91.8200 },
    { division: 'Chittagong', district: 'Chittagong', area: 'লালখান বাজার', type: 'City', lat: 22.3520, lng: 91.8280 },
    { division: 'Chittagong', district: 'Chittagong', area: 'পাহাড়তলী', type: 'City', lat: 22.3500, lng: 91.8050 },
    { division: 'Chittagong', district: 'Chittagong', area: 'ওয়াসা', type: 'City', lat: 22.3500, lng: 91.8100 },
    { division: 'Chittagong', district: 'Chittagong', area: 'বন্দর এলাকা', type: 'City', lat: 22.3200, lng: 91.8300 },
    { division: 'Chittagong', district: 'Chittagong', area: 'কাট্টলি', type: 'City', lat: 22.3150, lng: 91.7950 },
    { division: 'Chittagong', district: 'Chittagong', area: 'চৌমুহনী', type: 'City', lat: 22.3350, lng: 91.8200 },
    { division: 'Chittagong', district: 'Chittagong', area: 'মহেশখালী পাড়া', type: 'City', lat: 22.3420, lng: 91.8150 },
    { division: 'Chittagong', district: 'Chittagong', area: 'তেলপোল', type: 'City', lat: 22.3380, lng: 91.8100 },
    { division: 'Chittagong', district: 'Chittagong', area: 'কর্নফুলী', type: 'City', lat: 22.3250, lng: 91.8450 },
];

// Upazilas with approximate coordinates
const UPAZILA_LOCATIONS: Location[] = [
    { division: 'Chittagong', district: 'Chittagong', area: 'হাটহাজারী', type: 'Upazila', lat: 22.4680, lng: 91.7980 },
    { division: 'Chittagong', district: 'Chittagong', area: 'পটিয়া', type: 'Upazila', lat: 22.3350, lng: 91.9800 },
    { division: 'Chittagong', district: 'Chittagong', area: 'সীতাকুণ্ড', type: 'Upazila', lat: 22.6300, lng: 91.6500 },
    { division: 'Chittagong', district: 'Chittagong', area: 'মীরসরাই', type: 'Upazila', lat: 22.7450, lng: 91.4650 },
    { division: 'Chittagong', district: 'Chittagong', area: 'রাঙ্গুনিয়া', type: 'Upazila', lat: 22.5400, lng: 91.9200 },
    { division: 'Chittagong', district: 'Chittagong', area: 'রাউজান', type: 'Upazila', lat: 22.5700, lng: 91.7450 },
    { division: 'Chittagong', district: 'Chittagong', area: 'বাঁশখালী', type: 'Upazila', lat: 22.3150, lng: 91.9690 },
    { division: 'Chittagong', district: 'Chittagong', area: 'আনোয়ারা', type: 'Upazila', lat: 22.4400, lng: 91.6900 },
    { division: 'Chittagong', district: 'Chittagong', area: 'সাতকানিয়া', type: 'Upazila', lat: 22.0750, lng: 92.0520 },
    { division: 'Chittagong', district: 'Chittagong', area: 'চন্দনাইশ', type: 'Upazila', lat: 22.4700, lng: 91.9800 },
    { division: 'Chittagong', district: 'Chittagong', area: 'লোহাগাড়া', type: 'Upazila', lat: 22.4050, lng: 92.1350 },
    { division: 'Chittagong', district: 'Chittagong', area: 'বোয়ালখালী', type: 'Upazila', lat: 22.2800, lng: 91.8700 },
];

export const getAllLocations = (): Location[] => {
    return [...CITY_LOCATIONS, ...UPAZILA_LOCATIONS];
};
