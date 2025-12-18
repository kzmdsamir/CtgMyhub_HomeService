'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import RatingStars from '@/components/ui/RatingStars';
import ReviewForm from '@/components/reviews/ReviewForm';
import ChatWindow from '@/components/chat/ChatWindow';

interface BookingData {
  booking: {
    id: number;
    userId: number;
    providerId: number;
    serviceId: number;
    date: string;
    hours: number;
    tasks: string;
    totalAmount: number;
    status: string;
    consumerName: string;
    consumerPhone?: string;
    serviceName: string;
    providerName: string;
    providerRating?: number;
    providerAddress?: string;
    paymentStatus?: string;
    paymentAmount?: number;
    reviewRating?: number;
    reviewComment?: string;
    createdAt: string;
    updatedAt: string;
  };
}

export default function BookingPage() {
  const params = useParams();
  const router = useRouter();
  const { data: session } = useSession();
  const bookingId = params.id as string;
  const [data, setData] = useState<BookingData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    fetchBooking();
  }, [bookingId]);

  const fetchBooking = async () => {
    try {
      const response = await fetch(`/api/bookings/${bookingId}`);

      if (!response.ok) {
        throw new Error('Failed to fetch booking');
      }

      const result = await response.json();
      setData(result);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handlePayment = async () => {
    if (!data) return;

    setProcessing(true);
    try {
      const response = await fetch('/api/payments/initiate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookingId: data.booking.id,
          paymentMethod: 'bkash', // Default to bKash
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to initiate payment');
      }

      const result = await response.json();
      // In production, redirect to payment URL
      alert(`Payment initiated. Transaction ID: ${result.transactionId}`);
      fetchBooking();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setProcessing(false);
    }
  };

  const handleStatusUpdate = async (newStatus: string) => {
    if (!data) return;

    setProcessing(true);
    try {
      const response = await fetch(`/api/bookings/${bookingId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!response.ok) {
        throw new Error('Failed to update status');
      }

      fetchBooking();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-12 text-center">
        <div className="text-text-white">Loading booking...</div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="card bg-error-red/20 border-error-red text-error-red text-center py-4">
          {error || 'Booking not found'}
        </div>
      </div>
    );
  }

  const booking = data.booking;
  const isProvider = (session?.user as any)?.role === 'provider';
  const isConsumer = (session?.user as any)?.role === 'consumer';
  const isAdmin = (session?.user as any)?.role === 'admin';



  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <div className="card mb-6">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-3xl font-bold text-text-white">Booking Details</h1>
            <span className={`px-4 py-2 rounded-lg font-semibold ${booking.status === 'completed' ? 'bg-success-green/20 text-success-green' :
              booking.status === 'cancelled' ? 'bg-error-red/20 text-error-red' :
                booking.status === 'in_progress' ? 'bg-button-blue/20 text-button-blue' :
                  'bg-divider-gray text-text-white'
              }`}>
              {booking.status.replace('_', ' ').toUpperCase()}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h2 className="text-xl font-semibold text-text-white mb-4">Service Information</h2>
              <div className="space-y-2 text-text-white">
                <p><span className="opacity-75">Service:</span> <span className="font-semibold">{booking.serviceName}</span></p>
                <p><span className="opacity-75">Date:</span> <span className="font-semibold">{new Date(booking.date).toLocaleDateString()}</span></p>
                <p><span className="opacity-75">Hours:</span> <span className="font-semibold">{booking.hours}</span></p>
                <p><span className="opacity-75">Hours:</span> <span className="font-semibold">{booking.hours}</span></p>
                <div className="pt-2 border-t border-white/10 mt-2 space-y-1">
                  <p className="flex justify-between"><span className="opacity-75">Subtotal:</span> <span className="font-semibold">৳{booking.totalAmount - 80}</span></p>
                  <p className="flex justify-between"><span className="opacity-75">Transport Fee:</span> <span className="font-semibold">৳80</span></p>
                  <p className="flex justify-between text-lg pt-1 border-t border-white/10"><span className="font-bold">Total:</span> <span className="font-bold text-success-green">৳{booking.totalAmount}</span></p>
                </div>
              </div>
            </div>

            <div>
              <h2 className="text-xl font-semibold text-text-white mb-4">
                {isProvider ? 'Consumer' : 'Provider'} Information
              </h2>
              <div className="space-y-2 text-text-white">
                <p><span className="opacity-75">Name:</span> <span className="font-semibold">
                  {isProvider ? booking.consumerName : booking.providerName}
                </span></p>
                {isProvider && booking.consumerPhone && (
                  <p><span className="opacity-75">Phone:</span> <span className="font-semibold">{booking.consumerPhone}</span></p>
                )}
                {!isProvider && booking.providerRating && (
                  <p>
                    <span className="opacity-75">Rating:</span>{' '}
                    <RatingStars rating={booking.providerRating} size="sm" />
                  </p>
                )}
                {booking.providerAddress && (
                  <p><span className="opacity-75">Address:</span> <span className="font-semibold">{booking.providerAddress}</span></p>
                )}
              </div>
            </div>
          </div>

          <div className="mt-6">
            <h2 className="text-xl font-semibold text-text-white mb-2">Tasks</h2>
            <p className="text-text-white opacity-75">{booking.tasks}</p>
          </div>

          {booking.paymentStatus && (
            <div className="mt-6 p-4 bg-card-dark border border-divider-gray rounded-lg">
              <h2 className="text-xl font-semibold text-text-white mb-2">Payment Status</h2>
              <p className="text-text-white">
                <span className="opacity-75">Status:</span>{' '}
                <span className="font-semibold capitalize">{booking.paymentStatus}</span>
              </p>
              {booking.paymentAmount && (
                <p className="text-text-white mt-1">
                  <span className="opacity-75">Amount:</span>{' '}
                  <span className="font-semibold text-success-green">৳{booking.paymentAmount}</span>
                </p>
              )}
            </div>
          )}

          {booking.reviewRating && (
            <div className="mt-6 p-4 bg-card-dark border border-divider-gray rounded-lg">
              <h2 className="text-xl font-semibold text-text-white mb-2">Review</h2>
              <RatingStars rating={booking.reviewRating} size="lg" />
              {booking.reviewComment && (
                <p className="text-text-white opacity-75 mt-2">{booking.reviewComment}</p>
              )}
            </div>
          )}

          {isConsumer && booking.status === 'completed' && !booking.reviewRating && (
            <div className="mt-6 p-4 bg-card-dark border border-divider-gray rounded-lg">
              <h2 className="text-xl font-semibold text-text-white mb-4">Leave a Review</h2>
              <ReviewForm
                bookingId={booking.id}
                onSuccess={() => {
                  fetchBooking();
                }}
              />
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="card">
          <h2 className="text-xl font-semibold text-text-white mb-4">Actions</h2>
          <div className="flex flex-wrap gap-4">
            {isConsumer && booking.status === 'requested' && booking.paymentStatus !== 'holding' && (
              <button
                onClick={handlePayment}
                disabled={processing}
                className="btn-primary"
              >
                {processing ? 'Processing...' : 'Make Payment'}
              </button>
            )}

            {isProvider && booking.status === 'requested' && (
              <>
                <button
                  onClick={() => handleStatusUpdate('accepted')}
                  disabled={processing}
                  className="btn-primary"
                >
                  Accept Booking
                </button>
                <button
                  onClick={() => handleStatusUpdate('cancelled')}
                  disabled={processing}
                  className="btn-secondary"
                >
                  Reject
                </button>
              </>
            )}

            {isProvider && booking.status === 'accepted' && (
              <button
                onClick={() => handleStatusUpdate('in_progress')}
                disabled={processing}
                className="btn-primary"
              >
                Start Service
              </button>
            )}

            {isProvider && booking.status === 'in_progress' && (
              <button
                onClick={() => handleStatusUpdate('completed')}
                disabled={processing}
                className="btn-primary"
              >
                Mark as Completed
              </button>
            )}

            {isConsumer && (booking.status === 'requested' || booking.status === 'accepted') && (
              <button
                onClick={() => handleStatusUpdate('cancelled')}
                disabled={processing}
                className="btn-secondary text-red-400 hover:text-red-300 border-red-900/30 hover:bg-red-900/20"
              >
                Cancel Booking
              </button>
            )}

            {/* Message Button - Show for accepted bookings */}
            {booking.status === 'accepted' && (
              <button
                onClick={() => router.push(`/dashboard/messages?bookingId=${booking.id}`)}
                className="btn-primary bg-blue-600 hover:bg-blue-700"
              >
                {isProvider ? 'Message Customer' : 'Message Provider'}
              </button>
            )}

            <button
              onClick={() => router.push(`/provider/${booking.providerId}`)}
              className="btn-secondary"
            >
              View Provider Profile
            </button>
          </div>
        </div>

        {/* Chat Section */}
        {['accepted', 'in_progress'].includes(booking.status) && (
          <div className="mt-6 h-[600px] relative">
            <ChatWindow
              bookingId={booking.id}
              providerName={isProvider ? booking.consumerName : booking.providerName}
              className="h-full shadow-sm border border-gray-200 rounded-xl"
            />
          </div>
        )}
      </div>
    </div>
  );
}

