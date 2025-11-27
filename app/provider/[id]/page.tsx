'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import BookingForm from '@/components/bookings/BookingForm';
import RatingStars from '@/components/ui/RatingStars';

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

type TabType = 'overview' | 'faq' | 'howto' | 'reviews' | 'details';

export default function ProviderPage() {
  const params = useParams();
  const providerId = params.id as string;
  const [data, setData] = useState<ProviderData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedService, setSelectedService] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<TabType>('overview');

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

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-12 text-center">
        <div className="text-gray-700">লোড হচ্ছে...</div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="p-6 rounded-2xl bg-red-50 border border-red-200 text-red-600 text-center">
          {error || 'প্রোভাইডার খুঁজে পাওয়া যায়নি'}
        </div>
      </div>
    );
  }

  const selectedServiceData = data.services.find(s => s.serviceId === selectedService);

  const tabs: { id: TabType; label: string; icon: string }[] = [
    { id: 'overview', label: 'ওভারভিউ', icon: '📋' },
    { id: 'faq', label: 'FAQ', icon: '❓' },
    { id: 'howto', label: 'কীভাবে অর্ডার করবেন', icon: '📝' },
    { id: 'reviews', label: 'রিভিউ', icon: '⭐' },
    { id: 'details', label: 'বিস্তারিত', icon: '📄' },
  ];

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Provider Header */}
          <div className="p-6 rounded-2xl bg-white/60 backdrop-blur-xl border border-white/50 shadow-xl">
            <div className="flex items-start justify-between mb-4">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <h1 className="text-3xl font-bold text-gray-800">{data.provider.name}</h1>
                  {data.provider.isVerified && (
                    <span className="px-3 py-1 text-sm font-semibold bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-full shadow-lg">
                      ✓ যাচাইকৃত
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-4 mb-4">
                  <RatingStars rating={data.provider.rating} showValue size="lg" />
                  <span className="text-gray-600">
                    {data.provider.jobsDone} টি কাজ সম্পন্ন
                  </span>
                </div>
                {data.provider.address && (
                  <p className="text-gray-600">
                    📍 {data.provider.address}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Glass Tabs */}
          <div className="p-2 rounded-2xl bg-white/50 backdrop-blur-xl border border-white/40 shadow-xl">
            <div className="flex overflow-x-auto space-x-2 scrollbar-hide">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all duration-300 whitespace-nowrap ${activeTab === tab.id
                      ? 'bg-gradient-to-r from-brand-primary to-brand-secondary text-white shadow-lg scale-105'
                      : 'text-gray-600 hover:bg-white/70 backdrop-blur-sm hover:scale-105'
                    }`}
                >
                  <span>{tab.icon}</span>
                  <span>{tab.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Tab Content */}
          <div className="p-6 rounded-2xl bg-white/60 backdrop-blur-xl border border-white/50 shadow-xl">
            {activeTab === 'overview' && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-800 mb-4">সেবা সম্পর্কে</h2>
                  <p className="text-gray-700 leading-relaxed">
                    {data.provider.description || 'এই প্রোভাইডার সম্পর্কে কোনো বিবরণ পাওয়া যায়নি।'}
                  </p>
                </div>

                {/* Services */}
                <div>
                  <h3 className="text-xl font-bold text-gray-800 mb-4">প্রদত্ত সেবাসমূহ</h3>
                  <div className="space-y-3">
                    {data.services.map((service) => (
                      <div
                        key={service.id}
                        className={`p-4 rounded-xl border-2 cursor-pointer transition-all duration-300 ${selectedService === service.serviceId
                            ? 'border-brand-accent bg-brand-accent/10 shadow-lg scale-102'
                            : 'border-gray-200 bg-white/40 hover:border-brand-primary hover:shadow-md'
                          }`}
                        onClick={() => setSelectedService(service.serviceId)}
                      >
                        <div className="flex justify-between items-start">
                          <div>
                            <h4 className="font-bold text-gray-800">{service.serviceName}</h4>
                            {service.description && (
                              <p className="text-sm text-gray-600 mt-1">
                                {service.description}
                              </p>
                            )}
                          </div>
                          <div className="text-right">
                            <div className="text-lg font-bold text-green-600">
                              ৳{service.pricePerHour}/ঘণ্টা
                            </div>
                            <div className="text-sm text-gray-500">
                              ন্যূনতম: {service.minHours} ঘণ্টা
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'faq' && (
              <div className="space-y-4">
                <h2 className="text-2xl font-bold text-gray-800 mb-4">সচরাচর জিজ্ঞাসা (FAQ)</h2>
                {[
                  { q: 'সেবার মূল্য কীভাবে নির্ধারণ করা হয়?', a: 'প্রতিটি সেবার জন্য ঘণ্টা প্রতি মূল্য নির্ধারিত রয়েছে। অতিরিক্ত খরচ থাকলে তা আপনাকে আগেই জানানো হবে।' },
                  { q: 'পেমেন্ট কীভাবে করবো?', a: 'আপনি কাজ সম্পন্ন হওয়ার পর ক্যাশ অন ডেলিভারি অথবা অনলাইন পেমেন্ট করতে পারবেন।' },
                  { q: 'সার্ভিস ক্যানসেল করা যাবে?', a: 'হ্যাঁ, নির্ধারিত সময়ের ২৪ ঘণ্টা আগে ক্যানসেল করলে কোনো চার্জ লাগবে না।' },
                  { q: 'জরুরি সেবা পাওয়া যায়?', a: 'জরুরি সেবার জন্য প্রোভাইডারের সাথে সরাসরি যোগাযোগ করুন। অতিরিক্ত চার্জ প্রযোজ্য হতে পারে।' },
                ].map((faq, idx) => (
                  <div key={idx} className="p-4 rounded-xl bg-white/40 backdrop-blur-sm border border-gray-200">
                    <h3 className="font-bold text-gray-800 mb-2">প্রশ্ন: {faq.q}</h3>
                    <p className="text-gray-700">উত্তর: {faq.a}</p>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'howto' && (
              <div className="space-y-6">
                <h2 className="text-2xl font-bold text-gray-800 mb-4">কীভাবে অর্ডার করবেন</h2>
                {[
                  { step: '১', title: 'সেবা নির্বাচন করুন', desc: 'উপরের তালিকা থেকে আপনার প্রয়োজনীয় সেবা নির্বাচন করুন।' },
                  { step: '২', title: 'তারিখ ও সময় নির্ধারণ করুন', desc: 'আপনার সুবিধামত তারিখ ও সময় বেছে নিন।' },
                  { step: '৩', title: 'ঠিকানা প্রদান করুন', desc: 'সঠিক ঠিকানা এবং যোগাযোগের তথ্য দিন।' },
                  { step: '৪', title: 'বুকিং নিশ্চিত করুন', desc: 'সব তথ্য চেক করে বুকিং কনফার্ম করুন।' },
                  { step: '৫', title: 'সেবা গ্রহণ ও পেমেন্ট', desc: 'নির্ধারিত সময়ে প্রোভাইডার এসে কাজ সম্পন্ন করবে। কাজ শেষে পেমেন্ট করুন।' },
                ].map((item, idx) => (
                  <div key={idx} className="flex gap-4">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-r from-brand-primary to-brand-secondary text-white flex items-center justify-center text-xl font-bold flex-shrink-0 shadow-lg">
                      {item.step}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-bold text-gray-800 mb-1">{item.title}</h3>
                      <p className="text-gray-700">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'reviews' && (
              <div>
                <h2 className="text-2xl font-bold text-gray-800 mb-4">গ্রাহক রিভিউ</h2>
                {data.reviews.length === 0 ? (
                  <p className="text-gray-600">এখনও কোনো রিভিউ নেই।</p>
                ) : (
                  <div className="space-y-4">
                    {data.reviews.map((review) => (
                      <div key={review.id} className="p-4 rounded-xl bg-white/40 backdrop-blur-sm border border-gray-200">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <div className="font-bold text-gray-800">{review.reviewerName}</div>
                            <div className="text-sm text-gray-500">
                              {new Date(review.bookingDate).toLocaleDateString('bn-BD')}
                            </div>
                          </div>
                          <RatingStars rating={review.rating} />
                        </div>
                        {review.comment && (
                          <p className="text-gray-700 mt-2">{review.comment}</p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'details' && (
              <div className="space-y-6">
                <h2 className="text-2xl font-bold text-gray-800 mb-4">বিস্তারিত তথ্য</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl bg-white/40 backdrop-blur-sm border border-gray-200">
                    <h4 className="font-semibold text-gray-600 mb-1">মোট কাজ</h4>
                    <p className="text-2xl font-bold text-gray-800">{data.provider.jobsDone}</p>
                  </div>
                  <div className="p-4 rounded-xl bg-white/40 backdrop-blur-sm border border-gray-200">
                    <h4 className="font-semibold text-gray-600 mb-1">রেটিং</h4>
                    <p className="text-2xl font-bold text-gray-800">{data.provider.rating.toFixed(1)} ⭐</p>
                  </div>
                  <div className="p-4 rounded-xl bg-white/40 backdrop-blur-sm border border-gray-200">
                    <h4 className="font-semibold text-gray-600 mb-1">যাচাইকরণ স্ট্যাটাস</h4>
                    <p className="text-xl font-bold text-gray-800">
                      {data.provider.isVerified ? '✅ যাচাইকৃত' : '❌ যাচাই করা হয়নি'}
                    </p>
                  </div>
                  <div className="p-4 rounded-xl bg-white/40 backdrop-blur-sm border border-gray-200">
                    <h4 className="font-semibold text-gray-600 mb-1">যোগদানের তারিখ</h4>
                    <p className="text-lg font-bold text-gray-800">
                      {new Date(data.provider.createdAt).toLocaleDateString('bn-BD')}
                    </p>
                  </div>
                </div>

                {data.provider.address && (
                  <div className="p-4 rounded-xl bg-white/40 backdrop-blur-sm border border-gray-200">
                    <h4 className="font-semibold text-gray-600 mb-2">ঠিকানা</h4>
                    <p className="text-gray-800">📍 {data.provider.address}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Booking Sidebar */}
        <div className="lg:col-span-1">
          <div className="p-6 rounded-2xl bg-white/70 backdrop-blur-xl border border-white/50 shadow-2xl sticky top-24">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">সেবা বুক করুন</h2>

            {!selectedServiceData ? (
              <p className="text-gray-600">
                অনুগ্রহ করে একটি সেবা নির্বাচন করুন।
              </p>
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
      </div>
    </div>
  );
}
