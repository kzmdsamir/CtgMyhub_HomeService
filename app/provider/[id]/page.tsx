'use client';

import { useEffect, useState, useRef } from 'react';
import { useParams } from 'next/navigation';
import BookingForm from '@/components/bookings/BookingForm';
import RatingStars from '@/components/ui/RatingStars';
import Image from 'next/image';

interface ProviderData {
  provider: {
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
    createdAt: string;
    profilePicture?: string;
    coverImage?: string;
  };
  services: Array<{
    id: number;
    serviceId: number;
    serviceName: string;
    category?: string;
    pricePerHour: number;
    description?: string;
    minHours: number;
  }>;
  reviews: Array<{
    id: number;
    rating: number;
    comment?: string;
    reviewerName: string;
    bookingDate: string;
    createdAt: string;
  }>;
}

type TabType = 'overview' | 'reviews' | 'services' | 'faq';

export default function ProviderPage() {
  const params = useParams();
  const providerId = params.id as string;
  const [data, setData] = useState<ProviderData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedService, setSelectedService] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [isMobileBookingOpen, setIsMobileBookingOpen] = useState(false);

  const bookingSectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchProvider();
  }, [providerId]);

  const fetchProvider = async () => {
    try {
      const response = await fetch(`/api/providers/${providerId}`);

      if (!response.ok) {
        throw new Error('Failed to fetch provider');
      }

      const result = await response.json();
      setData(result);

      // Auto-select first service if available
      if (result.services && result.services.length > 0) {
        setSelectedService(result.services[0].serviceId);
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const scrollToBooking = () => {
    if (window.innerWidth < 1024) {
      setIsMobileBookingOpen(true);
    } else {
      bookingSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-primary"></div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center p-8">
          <div className="text-6xl mb-4">😕</div>
          <h2 className="text-xl font-bold text-gray-800 mb-2">প্রোভাইডার খুঁজে পাওয়া যায়নি</h2>
          <p className="text-gray-500">{error || 'অনুগ্রহ করে আবার চেষ্টা করুন'}</p>
        </div>
      </div>
    );
  }

  const selectedServiceData = data.services.find(s => s.serviceId === selectedService);
  const initial = data.provider.name.charAt(0).toUpperCase();

  return (
    <div className="min-h-screen bg-gray-50 pb-24 lg:pb-12">
      {/* Hero Header with Gradient or Cover Image */}
      <div className="relative h-48 md:h-64 overflow-hidden">
        {data.provider.coverImage ? (
          <Image
            src={data.provider.coverImage}
            alt="Cover"
            fill
            className="object-cover"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-r from-brand-primary to-brand-secondary">
            <div className="absolute inset-0 bg-black/10"></div>
            <div className="absolute -bottom-10 -right-10 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
            <div className="absolute top-10 left-10 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
          </div>
        )}
      </div>

      <div className="container mx-auto px-4 -mt-20 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content Column */}
          <div className="lg:col-span-2 space-y-6">

            {/* Profile Card */}
            <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 relative overflow-hidden">
              <div className="flex flex-col md:flex-row gap-6 items-start md:items-end">
                {/* Profile Image */}
                <div className="relative">
                  <div className="w-32 h-32 rounded-2xl border-4 border-white shadow-md bg-white overflow-hidden">
                    {data.provider.profilePicture ? (
                      <Image
                        src={data.provider.profilePicture}
                        alt={data.provider.name}
                        width={128}
                        height={128}
                        className="object-cover w-full h-full"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-brand-accent to-orange-400 flex items-center justify-center text-4xl font-bold text-white">
                        {initial}
                      </div>
                    )}
                  </div>
                  {Boolean(data.provider.isVerified) && (
                    <div className="absolute -bottom-3 -right-3 bg-green-500 text-white p-1.5 rounded-full border-4 border-white shadow-sm" title="Verified Provider">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                    </div>
                  )}
                </div>

                {/* Name & Stats */}
                <div className="flex-1 w-full">
                  <div className="flex justify-between items-start">
                    <div>
                      <h1 className="text-3xl font-bold text-gray-900 mb-1">{data.provider.name}</h1>
                      <p className="text-gray-500 flex items-center gap-1 mb-3">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                        </svg>
                        {data.provider.address || 'চট্টগ্রাম'}
                      </p>
                    </div>
                    <div className="hidden md:block">
                      <button
                        onClick={scrollToBooking}
                        className="bg-brand-primary hover:bg-brand-secondary text-white px-6 py-2.5 rounded-full font-semibold shadow-lg shadow-brand-primary/30 transition-all transform hover:-translate-y-0.5"
                      >
                        বুক করুন
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-4 mt-2">
                    <div className="bg-gray-50 px-4 py-2 rounded-xl border border-gray-100 flex items-center gap-2">
                      <span className="text-yellow-500 text-xl">★</span>
                      <div>
                        <span className="font-bold text-gray-900">{data.provider.rating.toFixed(1)}</span>
                        <span className="text-xs text-gray-500 block">রেটিং</span>
                      </div>
                    </div>
                    <div className="bg-gray-50 px-4 py-2 rounded-xl border border-gray-100 flex items-center gap-2">
                      <span className="text-blue-500 text-xl">✓</span>
                      <div>
                        <span className="font-bold text-gray-900">{data.provider.jobsDone}+</span>
                        <span className="text-xs text-gray-500 block">কাজ সম্পন্ন</span>
                      </div>
                    </div>
                    <div className="bg-gray-50 px-4 py-2 rounded-xl border border-gray-100 flex items-center gap-2">
                      <span className="text-green-500 text-xl">৳</span>
                      <div>
                        <span className="font-bold text-gray-900">সাশ্রয়ী</span>
                        <span className="text-xs text-gray-500 block">মূল্য</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Sticky Navigation Tabs */}
            <div className="sticky top-0 z-30 bg-gray-50/95 backdrop-blur-sm py-2 -mx-4 px-4 md:mx-0 md:px-0">
              <div className="flex space-x-2 overflow-x-auto scrollbar-hide bg-white p-1.5 rounded-xl shadow-sm border border-gray-200">
                {[
                  { id: 'overview', label: 'ওভারভিউ' },
                  { id: 'services', label: 'সেবাসমূহ' },
                  { id: 'reviews', label: `রিভিউ (${data.reviews.length})` },
                  { id: 'faq', label: 'FAQ' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as TabType)}
                    className={`flex-1 px-4 py-2.5 rounded-lg text-sm font-semibold transition-all whitespace-nowrap ${activeTab === tab.id
                      ? 'bg-brand-primary text-white shadow-md'
                      : 'text-gray-600 hover:bg-gray-50'
                      }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Content Sections */}
            <div className="space-y-6">
              {/* Overview Tab */}
              {(activeTab === 'overview' || activeTab === 'services') && (
                <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100 animate-fade-in">
                  <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <span className="w-1 h-6 bg-brand-primary rounded-full"></span>
                    সেবাসমূহ ও মূল্য
                  </h3>
                  <div className="grid grid-cols-1 gap-4">
                    {data.services.map((service) => (
                      <div
                        key={service.id}
                        onClick={() => setSelectedService(service.serviceId)}
                        className={`relative p-4 rounded-xl border-2 transition-all cursor-pointer group ${selectedService === service.serviceId
                          ? 'border-brand-primary bg-brand-primary/5'
                          : 'border-gray-100 hover:border-brand-primary/30 hover:bg-gray-50'
                          }`}
                      >
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <h4 className="font-bold text-gray-900 text-lg mb-1">{service.serviceName}</h4>
                            <p className="text-gray-500 text-sm line-clamp-2 mb-2">
                              {service.description || 'প্রফেশনাল সার্ভিস, দক্ষ টেকনিশিয়ান দ্বারা সম্পন্ন করা হয়।'}
                            </p>
                            <div className="flex items-center gap-3 text-sm">
                              <span className="bg-blue-50 text-blue-700 px-2 py-1 rounded-md font-medium">
                                ন্যূনতম {service.minHours} ঘণ্টা
                              </span>
                            </div>
                          </div>
                          <div className="text-right pl-4">
                            <div className="text-xl font-bold text-brand-primary">
                              ৳{service.pricePerHour}
                            </div>
                            <div className="text-xs text-gray-400">প্রতি ঘণ্টা</div>

                            <div className={`mt-3 w-6 h-6 rounded-full border-2 flex items-center justify-center ml-auto transition-colors ${selectedService === service.serviceId
                              ? 'border-brand-primary bg-brand-primary'
                              : 'border-gray-300'
                              }`}>
                              {selectedService === service.serviceId && (
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5 text-white" viewBox="0 0 20 20" fill="currentColor">
                                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'overview' && (
                <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100 animate-fade-in">
                  <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <span className="w-1 h-6 bg-brand-secondary rounded-full"></span>
                    প্রোভাইডার সম্পর্কে
                  </h3>
                  <p className="text-gray-600 leading-relaxed whitespace-pre-line">
                    {data.provider.description || 'এই প্রোভাইডার সম্পর্কে বিস্তারিত কোনো তথ্য দেওয়া হয়নি। তবে তিনি একজন ভেরিফায়েড প্রোভাইডার এবং তার কাজের মান যাচাইকৃত।'}
                  </p>
                </div>
              )}

              {/* Reviews Tab */}
              {(activeTab === 'overview' || activeTab === 'reviews') && (
                <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100 animate-fade-in">
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                      <span className="w-1 h-6 bg-yellow-400 rounded-full"></span>
                      গ্রাহক রিভিউ
                    </h3>
                    <div className="flex items-center gap-2 bg-yellow-50 px-3 py-1 rounded-lg">
                      <span className="text-yellow-500 font-bold">★</span>
                      <span className="font-bold text-gray-800">{data.provider.rating.toFixed(1)}</span>
                      <span className="text-gray-400 text-sm">({data.reviews.length})</span>
                    </div>
                  </div>

                  {data.reviews.length === 0 ? (
                    <div className="text-center py-8 text-gray-500 bg-gray-50 rounded-xl border border-dashed border-gray-200">
                      এখনও কোনো রিভিউ নেই
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {data.reviews.map((review) => (
                        <div key={review.id} className="border-b border-gray-100 last:border-0 pb-4 last:pb-0">
                          <div className="flex justify-between items-start mb-2">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center font-bold text-gray-500">
                                {review.reviewerName.charAt(0)}
                              </div>
                              <div>
                                <h4 className="font-bold text-gray-900 text-sm">{review.reviewerName}</h4>
                                <p className="text-xs text-gray-400">{new Date(review.bookingDate).toLocaleDateString('bn-BD')}</p>
                              </div>
                            </div>
                            <RatingStars rating={review.rating} size="sm" />
                          </div>
                          <p className="text-gray-600 text-sm pl-13 ml-13">{review.comment}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* FAQ Tab */}
              {(activeTab === 'faq') && (
                <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100 animate-fade-in">
                  <h3 className="text-xl font-bold text-gray-900 mb-4">সচরাচর জিজ্ঞাসা</h3>
                  <div className="space-y-3">
                    {[
                      { q: 'পেমেন্ট কীভাবে করব?', a: 'কাজ শেষে সরাসরি প্রোভাইডারকে ক্যাশ পেমেন্ট করতে পারবেন।' },
                      { q: 'নিরাপত্তা কেমন?', a: 'আমাদের সকল প্রোভাইডার ভেরিফায়েড এবং তাদের ব্যাকগ্রাউন্ড চেক করা হয়েছে।' },
                      { q: 'শিডিউল পরিবর্তন করা যাবে?', a: 'হ্যাঁ, প্রোভাইডারের সাথে কথা বলে সময় পরিবর্তন করতে পারবেন।' },
                    ].map((item, i) => (
                      <div key={i} className="bg-gray-50 rounded-xl p-4">
                        <h4 className="font-bold text-gray-800 mb-1 text-sm">? {item.q}</h4>
                        <p className="text-gray-600 text-sm">{item.a}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Desktop Sidebar Booking Form */}
          <div className="hidden lg:block lg:col-span-1">
            <div className="sticky top-24" ref={bookingSectionRef}>
              <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
                <div className="bg-brand-primary p-4 text-white text-center">
                  <h3 className="font-bold text-lg">বুকিং কনফার্ম করুন</h3>
                  <p className="text-white/80 text-sm">নিরাপদ ও দ্রুত সার্ভিস</p>
                </div>
                <div className="p-6">
                  {!selectedServiceData ? (
                    <div className="text-center py-8">
                      <div className="text-4xl mb-2">👆</div>
                      <p className="text-gray-500">বাম পাশ থেকে একটি সার্ভিস নির্বাচন করুন</p>
                    </div>
                  ) : (
                    <BookingForm
                      providerId={data.provider.id}
                      serviceId={selectedServiceData.serviceId}
                      pricePerHour={selectedServiceData.pricePerHour}
                      minHours={selectedServiceData.minHours}
                    />
                  )}
                </div>
              </div>

              {/* Trust Badges */}
              <div className="mt-6 grid grid-cols-3 gap-2 text-center">
                <div className="bg-white p-3 rounded-xl shadow-sm border border-gray-100">
                  <div className="text-2xl mb-1">🛡️</div>
                  <div className="text-xs font-bold text-gray-600">ভেরিফায়েড</div>
                </div>
                <div className="bg-white p-3 rounded-xl shadow-sm border border-gray-100">
                  <div className="text-2xl mb-1">⚡</div>
                  <div className="text-xs font-bold text-gray-600">দ্রুত সেবা</div>
                </div>
                <div className="bg-white p-3 rounded-xl shadow-sm border border-gray-100">
                  <div className="text-2xl mb-1">🤝</div>
                  <div className="text-xs font-bold text-gray-600">নিরাপদ</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Sticky Bottom Bar */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4 shadow-[0_-4px_20px_rgba(0,0,0,0.1)] lg:hidden z-50">
        <div className="flex items-center gap-4">
          <div className="flex-1">
            {selectedServiceData ? (
              <div>
                <p className="text-xs text-gray-500">নির্বাচিত সার্ভিস</p>
                <p className="font-bold text-brand-primary truncate">{selectedServiceData.serviceName}</p>
                <p className="text-xs font-semibold text-gray-900">৳{selectedServiceData.pricePerHour}/ঘণ্টা</p>
              </div>
            ) : (
              <p className="text-gray-500 font-medium">কোনো সার্ভিস নির্বাচিত হয়নি</p>
            )}
          </div>
          <button
            onClick={() => setIsMobileBookingOpen(true)}
            disabled={!selectedServiceData}
            className={`px-8 py-3 rounded-xl font-bold text-white shadow-lg transition-all ${selectedServiceData
              ? 'bg-brand-primary hover:bg-brand-secondary shadow-brand-primary/30'
              : 'bg-gray-300 cursor-not-allowed'
              }`}
          >
            বুক করুন
          </button>
        </div>
      </div>

      {/* Mobile Booking Modal/Drawer */}
      {
        isMobileBookingOpen && (
          <div className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center">
            <div
              className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
              onClick={() => setIsMobileBookingOpen(false)}
            ></div>
            <div className="relative bg-white w-full max-w-lg rounded-t-3xl sm:rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] overflow-y-auto animate-slide-up">
              <div className="sticky top-0 bg-white border-b border-gray-100 p-4 flex justify-between items-center z-10">
                <h3 className="font-bold text-lg text-gray-900">বুকিং সম্পন্ন করুন</h3>
                <button
                  onClick={() => setIsMobileBookingOpen(false)}
                  className="p-2 bg-gray-100 rounded-full hover:bg-gray-200 transition-colors"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-500" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                </button>
              </div>
              <div className="p-6">
                {selectedServiceData ? (
                  <BookingForm
                    providerId={data.provider.id}
                    serviceId={selectedServiceData.serviceId}
                    pricePerHour={selectedServiceData.pricePerHour}
                    minHours={selectedServiceData.minHours}
                    onSuccess={() => {
                      setIsMobileBookingOpen(false);
                      window.location.href = '/dashboard'; // Force redirect
                    }}
                  />
                ) : (
                  <div className="text-center py-10">
                    <p className="text-red-500">দয়া করে আগে একটি সার্ভিস নির্বাচন করুন</p>
                    <button
                      onClick={() => setIsMobileBookingOpen(false)}
                      className="mt-4 text-brand-primary font-bold underline"
                    >
                      ফিরে যান
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )
      }
    </div >
  );
}
