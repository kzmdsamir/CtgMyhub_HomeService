import { z } from 'zod';

// Auth schemas
export const registerSchema = z.object({
  name: z.string().min(2).max(100),
  phone: z.string().regex(/^(\+880|880|0)?1[3-9]\d{8}$/, 'Valid Bangladesh mobile number required (example: 01712345678 or +8801712345678)'),
  password: z.string().min(6).max(100),
  role: z.enum(['consumer', 'provider']).optional(),
});

export const loginSchema = z.object({
  phone: z.string().regex(/^(\+880|880|0)?1[3-9]\d{8}$/, 'Valid Bangladesh mobile number required'),
  password: z.string().min(1),
});

// Provider schemas
export const createProviderSchema = z.object({
  description: z.string().min(10).max(1000).optional(),
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  address: z.string().min(5).max(500),
});

export const updateProviderServiceSchema = z.object({
  serviceId: z.number().int().positive(),
  pricePerHour: z.number().positive(),
  description: z.string().max(500).optional(),
  minHours: z.number().int().positive().default(1),
  isActive: z.boolean().default(true),
});

// Booking schemas
export const createBookingSchema = z.object({
  providerId: z.number().int().positive(),
  serviceId: z.number().int().positive(), // Generic Service ID (kept for ref)
  providerServiceId: z.number().int().positive().optional(), // Specific Variation ID
  items: z.array(z.object({
    providerServiceId: z.number().int().positive(),
    quantity: z.number().int().positive()
  })).optional(),
  date: z.string().optional().default(new Date().toISOString().split('T')[0]),
  hours: z.number().int().positive().optional().default(1),
  customerMobile: z.string().optional().default('01700000000'),
  serviceArea: z.string().optional().default('Chittagong'),
  customerAddress: z.string().optional().default('Address'),
  tasks: z.string().optional().default('Service required'),
});

export const updateBookingStatusSchema = z.object({
  status: z.enum(['accepted', 'in_progress', 'completed', 'cancelled', 'disputed']),
});

// Review schemas
export const createReviewSchema = z.object({
  bookingId: z.number().int().positive(),
  rating: z.number().int().min(1).max(5),
  comment: z.string().max(1000).optional(),
});

// Payment schemas
export const initiatePaymentSchema = z.object({
  bookingId: z.number().int().positive(),
  paymentMethod: z.enum(['bkash', 'nagad']),
});

export const confirmPaymentSchema = z.object({
  transactionId: z.string().min(1),
  bookingId: z.number().int().positive(),
});

// Search schemas
export const searchProvidersSchema = z.object({
  service: z.string().transform((val: string) => parseInt(val, 10)).pipe(z.number().int().positive()),
  lat: z.string().transform((val: string) => parseFloat(val)).pipe(z.number().min(-90).max(90)),
  lng: z.string().transform((val: string) => parseFloat(val)).pipe(z.number().min(-180).max(180)),
  radius: z.string().transform((val: string) => parseFloat(val)).pipe(z.number().positive()).optional().default('10'),
});
