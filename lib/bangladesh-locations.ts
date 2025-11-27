// Bangladesh Divisions and Districts with approximate coordinates
export interface Location {
  division: string;
  district: string;
  lat: number;
  lng: number;
}

export const BANGLADESH_LOCATIONS: Location[] = [
  // Dhaka Division
  { division: 'Dhaka', district: 'Dhaka', lat: 23.8103, lng: 90.4125 },
  { division: 'Dhaka', district: 'Gazipur', lat: 24.0025, lng: 90.4264 },
  { division: 'Dhaka', district: 'Narayanganj', lat: 23.6238, lng: 90.5000 },
  { division: 'Dhaka', district: 'Tangail', lat: 24.2513, lng: 89.9167 },
  { division: 'Dhaka', district: 'Mymensingh', lat: 24.7471, lng: 90.4203 },
  { division: 'Dhaka', district: 'Kishoreganj', lat: 24.4444, lng: 90.7833 },
  { division: 'Dhaka', district: 'Manikganj', lat: 23.8600, lng: 90.0000 },
  { division: 'Dhaka', district: 'Munshiganj', lat: 23.5500, lng: 90.5167 },
  { division: 'Dhaka', district: 'Narsingdi', lat: 23.9167, lng: 90.7167 },
  { division: 'Dhaka', district: 'Faridpur', lat: 23.6000, lng: 89.8333 },
  { division: 'Dhaka', district: 'Gopalganj', lat: 23.0167, lng: 89.8167 },
  { division: 'Dhaka', district: 'Madaripur', lat: 23.1667, lng: 90.2000 },
  { division: 'Dhaka', district: 'Rajbari', lat: 23.7500, lng: 89.6667 },
  { division: 'Dhaka', district: 'Shariatpur', lat: 23.2000, lng: 90.3500 },
  
  // Chittagong Division
  { division: 'Chittagong', district: 'Chittagong', lat: 22.3569, lng: 91.7832 },
  { division: 'Chittagong', district: 'Cox\'s Bazar', lat: 21.4272, lng: 92.0058 },
  { division: 'Chittagong', district: 'Comilla', lat: 23.4619, lng: 91.1850 },
  { division: 'Chittagong', district: 'Feni', lat: 23.0167, lng: 91.4000 },
  { division: 'Chittagong', district: 'Brahmanbaria', lat: 23.9667, lng: 91.1000 },
  { division: 'Chittagong', district: 'Chandpur', lat: 23.2333, lng: 90.7000 },
  { division: 'Chittagong', district: 'Lakshmipur', lat: 22.9500, lng: 90.8333 },
  { division: 'Chittagong', district: 'Noakhali', lat: 22.8667, lng: 91.1000 },
  { division: 'Chittagong', district: 'Rangamati', lat: 22.6333, lng: 92.2000 },
  { division: 'Chittagong', district: 'Bandarban', lat: 22.2000, lng: 92.2167 },
  { division: 'Chittagong', district: 'Khagrachhari', lat: 23.1000, lng: 91.9833 },
  
  // Rajshahi Division
  { division: 'Rajshahi', district: 'Rajshahi', lat: 24.3667, lng: 88.6000 },
  { division: 'Rajshahi', district: 'Bogura', lat: 24.8500, lng: 89.3667 },
  { division: 'Rajshahi', district: 'Pabna', lat: 24.0000, lng: 89.2500 },
  { division: 'Rajshahi', district: 'Sirajganj', lat: 24.4500, lng: 89.7000 },
  { division: 'Rajshahi', district: 'Natore', lat: 24.4167, lng: 88.9333 },
  { division: 'Rajshahi', district: 'Naogaon', lat: 24.8000, lng: 88.9333 },
  { division: 'Rajshahi', district: 'Joypurhat', lat: 25.1000, lng: 89.0167 },
  { division: 'Rajshahi', district: 'Chapai Nawabganj', lat: 24.6000, lng: 88.2833 },
  
  // Khulna Division
  { division: 'Khulna', district: 'Khulna', lat: 22.8088, lng: 89.2467 },
  { division: 'Khulna', district: 'Jessore', lat: 23.1667, lng: 89.2167 },
  { division: 'Khulna', district: 'Satkhira', lat: 22.7167, lng: 89.0833 },
  { division: 'Khulna', district: 'Bagerhat', lat: 22.6500, lng: 89.7833 },
  { division: 'Khulna', district: 'Chuadanga', lat: 23.6333, lng: 88.8500 },
  { division: 'Khulna', district: 'Jhenaidah', lat: 23.5333, lng: 89.1667 },
  { division: 'Khulna', district: 'Kushtia', lat: 23.9000, lng: 89.1167 },
  { division: 'Khulna', district: 'Magura', lat: 23.4833, lng: 89.4167 },
  { division: 'Khulna', district: 'Meherpur', lat: 23.7667, lng: 88.6333 },
  { division: 'Khulna', district: 'Narail', lat: 23.1667, lng: 89.5000 },
  
  // Barisal Division
  { division: 'Barisal', district: 'Barisal', lat: 22.7010, lng: 90.3535 },
  { division: 'Barisal', district: 'Bhola', lat: 22.6833, lng: 90.6500 },
  { division: 'Barisal', district: 'Barguna', lat: 22.1500, lng: 90.1167 },
  { division: 'Barisal', district: 'Jhalokati', lat: 22.6333, lng: 90.2000 },
  { division: 'Barisal', district: 'Patuakhali', lat: 22.3500, lng: 90.3167 },
  { division: 'Barisal', district: 'Pirojpur', lat: 22.5833, lng: 90.0000 },
  
  // Sylhet Division
  { division: 'Sylhet', district: 'Sylhet', lat: 24.8949, lng: 91.8687 },
  { division: 'Sylhet', district: 'Moulvibazar', lat: 24.4833, lng: 91.7833 },
  { division: 'Sylhet', district: 'Habiganj', lat: 24.3667, lng: 91.4167 },
  { division: 'Sylhet', district: 'Sunamganj', lat: 25.0667, lng: 91.4000 },
  
  // Rangpur Division
  { division: 'Rangpur', district: 'Rangpur', lat: 25.7500, lng: 89.2500 },
  { division: 'Rangpur', district: 'Dinajpur', lat: 25.6333, lng: 88.6333 },
  { division: 'Rangpur', district: 'Gaibandha', lat: 25.2500, lng: 89.5167 },
  { division: 'Rangpur', district: 'Kurigram', lat: 25.8000, lng: 89.6500 },
  { division: 'Rangpur', district: 'Lalmonirhat', lat: 25.9167, lng: 89.4500 },
  { division: 'Rangpur', district: 'Nilphamari', lat: 25.9333, lng: 88.8500 },
  { division: 'Rangpur', district: 'Panchagarh', lat: 26.3333, lng: 88.5500 },
  { division: 'Rangpur', district: 'Thakurgaon', lat: 26.0333, lng: 88.4667 },
];

export const DIVISIONS = Array.from(new Set(BANGLADESH_LOCATIONS.map(loc => loc.division)));

export function getDistrictsByDivision(division: string): Location[] {
  return BANGLADESH_LOCATIONS.filter(loc => loc.division === division);
}

export function getLocationByDistrict(district: string): Location | undefined {
  return BANGLADESH_LOCATIONS.find(loc => loc.district === district);
}

