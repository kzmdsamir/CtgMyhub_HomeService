'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useRouter } from 'next/navigation';
import { useToast } from '@/components/ui/Toast';

import { useSession } from 'next-auth/react';
// import SuccessModal from '@/components/ui/SuccessModal';

const bookingSchema = z.object({
  date: z.string().optional().default(new Date().toISOString().split('T')[0]),
  hours: z.number().int().positive().optional().default(1),
  customerMobile: z.string().optional().default('01700000000'),
  serviceArea: z.string().optional().default('Chittagong'),
  customerAddress: z.string().optional().default('Address'),
  tasks: z.string().optional().default('Service required'),
});

interface BookingFormProps {
  providerId: number;
  serviceId: number;
  pricePerHour: number;
  minHours: number;
  onSuccess?: () => void;
}

export default function BookingForm({
  providerId,
  serviceId,
  pricePerHour,
  minHours,
  onSuccess,
}: BookingFormProps) {
  const router = useRouter();
  const { data: session } = useSession();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { showToast } = useToast();
  // const [showSuccessModal, setShowSuccessModal] = useState(false);
  // const [bookingId, setBookingId] = useState<number | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      date: new Date().toISOString().split('T')[0],
      hours: minHours,
      customerMobile: session?.user?.email || '', // Using email field as it stores phone in NextAuth config
      serviceArea: '',
      customerAddress: '',
      tasks: '',
    },
  });

  const hours = watch('hours') || minHours;
  const totalAmount = hours * pricePerHour;

  const onSubmit = async (data: z.infer<typeof bookingSchema>) => {
    if (!session) {
      alert('You need to make an account to book a service');
      router.push('/auth/register');
      return;
    }

    console.log('Submitting booking data:', data);
    setIsSubmitting(true);
    setError(null);

    try {
      console.log('Sending request to /api/bookings...');
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          providerId,
          serviceId,
          ...data,
        }),
      });

      console.log('Response status:', response.status);

      if (!response.ok) {
        const errorData = await response.json();
        console.error('Booking failed:', errorData);
        throw new Error(errorData.error || 'Failed to create booking');
      }

      const result = await response.json();
      console.log('Booking success:', result);

      // Temporary: Use alert instead of modal for testing
      alert(`✅ Booking Successful!\n\nBooking ID: #${result.booking.id}\n\nYou will be redirected to your dashboard.`);
      showToast('বুকিং সফল হয়েছে!', 'success');

      setTimeout(() => {
        if (onSuccess) {
          onSuccess();
        } else {
          window.location.href = '/dashboard';
        }
      }, 1500);
    } catch (err: any) {
      console.error('Booking error:', err);
      setError(err.message);
      alert(`Booking Failed: ${err.message}`);
      showToast(err.message || 'বুকিং তৈরি করতে ব্যর্থ হয়েছে', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const onInvalid = (errors: any) => {
    console.error('Form validation errors:', errors);
    alert('Please check the form for errors.');
  };

  return (
    <form onSubmit={handleSubmit(onSubmit, onInvalid)} className="space-y-4">
      {error && (
        <div className="bg-error-red/20 border border-error-red text-error-red px-4 py-3 rounded">
          {error}
        </div>
      )}

      <div>
        <label className="block text-gray-800 mb-2 font-medium">
          সেবার তারিখ *
        </label>
        <input
          type="date"
          {...register('date')}
          min={new Date().toISOString().split('T')[0]}
          className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/20 outline-none transition-all"
        />
        {errors.date && (
          <p className="text-error-red text-sm mt-1">{errors.date.message}</p>
        )}
      </div>

      <div>
        <label className="block text-gray-800 mb-2 font-medium">
          ঘণ্টা (ন্যূনতম {minHours}) *
        </label>
        <input
          type="number"
          {...register('hours', { valueAsNumber: true })}
          min={minHours}
          max={8}
          className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/20 outline-none transition-all"
        />
        {errors.hours && (
          <p className="text-error-red text-sm mt-1">{errors.hours.message}</p>
        )}
      </div>

      <div>
        <label className="block text-gray-800 mb-2 font-medium">
          গ্রাহকের মোবাইল নম্বর *
        </label>
        <input
          type="tel"
          {...register('customerMobile')}
          placeholder="০১৭XXXXXXXX"
          className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/20 outline-none transition-all"
        />
        {errors.customerMobile && (
          <p className="text-error-red text-sm mt-1">{errors.customerMobile.message}</p>
        )}
      </div>

      <div>
        <label className="block text-gray-800 mb-2 font-medium">
          সেবার এলাকা *
        </label>
        <input
          type="text"
          {...register('serviceArea')}
          placeholder="যে এলাকায় সেবা প্রয়োজন (যেমন: আগ্রাবাদ, খুলশী)"
          className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/20 outline-none transition-all"
        />
        {errors.serviceArea && (
          <p className="text-error-red text-sm mt-1">{errors.serviceArea.message}</p>
        )}
      </div>

      <div>
        <label className="block text-gray-800 mb-2 font-medium">
          সম্পূর্ণ ঠিকানা *
        </label>
        <textarea
          {...register('customerAddress')}
          rows={3}
          placeholder="বাড়ি/ফ্ল্যাট নম্বর, রাস্তা, উল্লেখযোগ্য স্থান..."
          className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/20 outline-none transition-all resize-none"
        />
        {errors.customerAddress && (
          <p className="text-error-red text-sm mt-1">{errors.customerAddress.message}</p>
        )}
      </div>

      <div>
        <label className="block text-gray-800 mb-2 font-medium">
          সেবার বিস্তারিত বর্ণনা *
        </label>
        <textarea
          {...register('tasks')}
          rows={4}
          placeholder="আপনার প্রয়োজনীয় সেবার বিস্তারিত বর্ণনা লিখুন..."
          className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/20 outline-none transition-all resize-none"
        />
        {errors.tasks && (
          <p className="text-error-red text-sm mt-1">{errors.tasks.message}</p>
        )}
      </div>

      <div className="bg-gradient-to-br from-brand-primary/10 to-brand-secondary/10 border-2 border-brand-accent/30 rounded-lg p-4">
        <div className="flex justify-between items-center mb-2">
          <span className="text-gray-700">ঘণ্টা প্রতি মূল্য:</span>
          <span className="text-gray-900 font-semibold">৳{pricePerHour}</span>
        </div>
        <div className="flex justify-between items-center mb-2">
          <span className="text-gray-700">ঘণ্টা:</span>
          <span className="text-gray-900 font-semibold">{hours}</span>
        </div>
        <div className="border-t-2 border-brand-accent/20 pt-2 mt-2">
          <div className="flex justify-between items-center">
            <span className="text-lg font-bold text-gray-800">মোট পরিমাণ:</span>
            <span className="text-lg font-bold text-success-green">৳{totalAmount}</span>
          </div>
        </div>
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full bg-gradient-to-r from-brand-primary to-brand-secondary text-white py-3 rounded-lg font-semibold hover:shadow-lg hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isSubmitting ? 'বুকিং তৈরি হচ্ছে...' : 'বুকিং নিশ্চিত করুন'}
      </button>
    </form>
  );
}
