export interface Provider {
  id: number;
  userId: number;
  name: string;
  description?: string;
  rating: number;
  jobsDone: number;
  lat?: number;
  lng?: number;
  address?: string;
  isVerified: boolean;
  createdAt: Date;
}

export interface ProviderWithDistance extends Provider {
  distance?: number;
  pricePerHour?: number;
  services?: string[];
}

export interface Service {
  id: number;
  name: string;
  category?: string;
  createdAt: Date;
}

export interface ProviderService {
  id: number;
  providerId: number;
  serviceId: number;
  pricePerHour: number;
  description?: string;
  minHours: number;
  isActive: boolean;
}

export interface Booking {
  id: number;
  userId: number;
  providerId: number;
  serviceId: number;
  date: Date;
  hours: number;
  tasks: string;
  totalAmount: number;
  status: 'requested' | 'accepted' | 'in_progress' | 'completed' | 'cancelled' | 'disputed';
  createdAt: Date;
  updatedAt: Date;
}

export interface Transaction {
  id: number;
  bookingId: number;
  amount: number;
  status: 'holding' | 'released' | 'refunded' | 'failed';
  externalTxId?: string;
  providerPayoutAmount?: number;
  platformFee?: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface Review {
  id: number;
  bookingId: number;
  rating: number;
  comment?: string;
  createdAt: Date;
}

