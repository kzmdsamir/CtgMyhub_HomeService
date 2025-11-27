import { z } from 'zod';

// Auth schemas
export const registerSchema = z.object({
  name: z.string().min(2).max(100),
  phone: z.string().regex(/^\+?[1-9]\d{1,14}$/, 'Invalid phone number format'),
  password: z.string().min(6).max(100),
  role: z.enum(['consumer', 'provider']).optional(),
});

export const loginSchema = z.object({
  phone: z.string().regex(/^\+?[1-9]\d{1,14}$/, 'Invalid phone number format'),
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
  serviceId: z.number().int().positive(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format'),
  hours: z.number().int().min(1).max(8),
  customerMobile: z.string().regex(/^01[3-9]\d{8}$/, 'Valid Bangladesh mobile number required'),
  serviceArea: z.string().min(2).max(200),
  customerAddress: z.string().min(10).max(500),
  tasks: z.string().min(10).max(500),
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
