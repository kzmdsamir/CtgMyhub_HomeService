'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import RatingStars from '@/components/ui/RatingStars';

const reviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  comment: z.string().max(1000).optional(),
});

interface ReviewFormProps {
  bookingId: number;
  onSuccess?: () => void;
}

export default function ReviewForm({ bookingId, onSuccess }: ReviewFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedRating, setSelectedRating] = useState(0);
  
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(reviewSchema),
    defaultValues: {
      rating: 0,
      comment: '',
    },
  });
  
  const handleRatingClick = (rating: number) => {
    setSelectedRating(rating);
    setValue('rating', rating);
  };
  
  const onSubmit = async (data: z.infer<typeof reviewSchema>) => {
    setIsSubmitting(true);
    setError(null);
    
    try {
      const response = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookingId,
          ...data,
        }),
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to submit review');
      }
      
      if (onSuccess) {
        onSuccess();
      }
    } catch (err: any) {
      setError(err.message);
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
        <label className="block text-text-white mb-2 font-medium">
          Rating
        </label>
        <div className="flex gap-2">
          {[1, 2, 3, 4, 5].map((rating) => (
            <button
              key={rating}
              type="button"
              onClick={() => handleRatingClick(rating)}
              className={`text-3xl transition-all ${
                rating <= selectedRating
                  ? 'text-gold-accent'
                  : 'text-divider-gray hover:text-gold-accent/50'
              }`}
            >
              ★
            </button>
          ))}
        </div>
        <input type="hidden" {...register('rating', { valueAsNumber: true })} />
        {errors.rating && (
          <p className="text-error-red text-sm mt-1">{errors.rating.message}</p>
        )}
      </div>
      
      <div>
        <label className="block text-text-white mb-2 font-medium">
          Comment (Optional)
        </label>
        <textarea
          {...register('comment')}
          rows={4}
          className="input"
          placeholder="Share your experience..."
        />
        {errors.comment && (
          <p className="text-error-red text-sm mt-1">{errors.comment.message}</p>
        )}
      </div>
      
      <button
        type="submit"
        disabled={isSubmitting || selectedRating === 0}
        className="btn-primary w-full"
      >
        {isSubmitting ? 'Submitting...' : 'Submit Review'}
      </button>
    </form>
  );
}

