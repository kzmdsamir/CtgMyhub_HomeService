'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useRouter } from 'next/navigation';
import { useToast } from '@/components/ui/Toast';

const bookingSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'তারিখ সঠিক ফরম্যাটে হতে হবে'),
  hours: z.number().int().min(1, 'ন্যূনতম ১ ঘণ্টা').max(8, 'সর্বোচ্চ ৮ ঘণ্টা'),
  customerMobile: z.string()
    .regex(/^01[3-9]\d{8}$/, 'সঠিক বাংলাদেশী মোবাইল নম্বর লিখুন (উদাহরণ: 01712345678)'),
  serviceArea: z.string()
    .min(2, 'এলাকার নাম লিখুন')
    .max(200, 'এলাকার নাম ২০০ অক্ষরের মধ্যে হতে হবে'),
  customerAddress: z.string()
    .min(10, 'সম্পূর্ণ ঠিকানা লিখুন (নূ্যনতম ১০ অক্ষর)')
    .max(500, 'ঠিকানা ৫০০ অক্ষরের মধ্যে হতে হবে'),
  tasks: z.string()
    .min(10, 'সেবার বিস্তারিত বর্ণনা লিখুন (নূনতম ১০ অক্ষর)')
    .max(500, 'বর্ণনা ৫০০ অক্ষরের মধ্যে হতে হবে'),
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
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { showToast } = useToast();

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
      customerMobile: '',
      serviceArea: '',
      customerAddress: '',
      tasks: '',
    },
  });

  const hours = watch('hours') || minHours;
  const totalAmount = hours * pricePerHour;

  const onSubmit = async (data: z.infer<typeof bookingSchema>) => {
    setIsSubmitting(true);
    setError(null);

    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          providerId,
          serviceId,
          ...data,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create booking');
      }

      const result = await response.json();

      showToast('বুকিং সফল হয়েছে!', 'success');

      if (onSuccess) {
        onSuccess();
      } else {
        router.push(`/booking/${result.booking.id}`);
      }
    } catch (err: any) {
      setError(err.message);
      showToast(err.message || 'বুকিং তৈরি করতে ব্যর্থ হয়েছে', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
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
