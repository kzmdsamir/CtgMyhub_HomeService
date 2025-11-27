'use client';

import React from 'react';

interface Review {
    id: number;
    name: string;
    location: string;
    rating: number;
    text: string;
}

const REVIEWS: Review[] = [
    {
        id: 1,
        name: 'করিম আহমেদ',
        location: 'আগ্রাবাদ',
        rating: 5,
        text: 'অসাধারণ সার্ভিস! প্লাম্বার সময়মতো এসেছিলেন এবং খুব দক্ষতার সাথে কাজ করেছেন। অত্যন্ত সন্তুষ্ট।'
    },
    {
        id: 2,
        name: 'ফাতেমা বেগম',
        location: 'খুলশী',
        rating: 5,
        text: 'এসি মেরামতের জন্য যে টেকনিশিয়ান এসেছিলেন তিনি অত্যন্ত পেশাদার। দুর্দান্ত অভিজ্ঞতা!'
    },
    {
        id: 3,
        name: 'রহিম উদ্দিন',
        location: 'পাঁচলাইশ',
        rating: 4,
        text: 'ভালো সার্ভিস এবং যুক্তিসঙ্গত মূল্য। ইলেকট্রিক্যাল কাজের জন্য আবার ব্যবহার করব।'
    },
    {
        id: 4,
        name: 'নাজমা খাতুন',
        location: 'নাসিরাবাদ',
        rating: 5,
        text: 'হোম ক্লিনিং সার্ভিস চমৎকার ছিল। পুরো দল খুব সহযোগী এবং কঠোর পরিশ্রমী।'
    },
    {
        id: 5,
        name: 'জাহিদ হাসান',
        location: 'চকবাজার',
        rating: 5,
        text: 'মাই সিটিজি হাব থেকে ব্যবহার করে খুবই খুশি। বুকিং প্রক্রিয়া সহজ এবং সার্ভিস মানসম্পন্ন।'
    },
    {
        id: 6,
        name: 'সালমা আক্তার',
        location: 'হালিশহর',
        rating: 4,
        text: 'কার্পেন্টার অত্যন্ত দক্ষ ছিলেন। আমার ফার্নিচার মেরামত নিখুঁতভাবে করেছেন।'
    },
    {
        id: 7,
        name: 'আব্দুল করিম',
        location: 'কাটগড়',
        rating: 5,
        text: 'গ্যাস লাইন ইনস্টলেশনের জন্য পেশাদার এবং নিরাপদ কাজ করেছেন। সুপারিশ করছি!'
    },
    {
        id: 8,
        name: 'রুবিনা সুলতানা',
        location: 'বায়েজিদ',
        rating: 5,
        text: 'ওয়াশিং মেশিন রিপেয়ার দ্রুত এবং কার্যকর হয়েছে। খুবই ভালো অভিজ্ঞতা।'
    },
    {
        id: 9,
        name: 'মোহাম্মদ আলী',
        location: 'প্রবর্তক',
        rating: 4,
        text: 'পেইন্টিং সার্ভিস দারুণ ছিল। দল সময়মতো কাজ শেষ করেছে এবং পরিষ্কার রেখে গেছে।'
    },
    {
        id: 10,
        name: 'শামীমা পারভীন',
        location: 'মেহেদীবাগ',
        rating: 5,
        text: 'সিসিটিভি ইনস্টলেশন খুব পেশাদারভাবে করা হয়েছে। প্রযুক্তিবিদ সব কিছু বুঝিয়ে দিয়েছেন।'
    },
    {
        id: 11,
        name: 'তানভীর হোসেন',
        location: 'জামাল খান',
        rating: 5,
        text: 'আইটি সাপোর্ট দ্রুত এবং কার্যকর। আমার কম্পিউটার সমস্যা সমাধান করে দিয়েছেন।'
    },
    {
        id: 12,
        name: 'রেহানা বেগম',
        location: 'কোতোয়ালী',
        rating: 4,
        text: 'ফ্রিজ মেরামতের জন্য দক্ষ টেকনিশিয়ান এসেছিলেন। সার্ভিস সন্তোষজনক।'
    }
];

const ReviewCard: React.FC<{ review: Review }> = ({ review }) => {
    return (
        <div className="review-card bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 min-w-[320px] max-w-[320px] mx-3 flex-shrink-0 border border-gray-100">
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-brand-primary to-brand-secondary flex items-center justify-center text-white font-bold text-lg shadow-md">
                        {review.name.charAt(0)}
                    </div>
                    <div>
                        <h4 className="font-bold text-brand-text text-base">{review.name}</h4>
                        <p className="text-sm text-gray-500">📍 {review.location}</p>
                    </div>
                </div>
                <div className="flex gap-0.5">
                    {[...Array(5)].map((_, i) => (
                        <span key={i} className={`text-lg ${i < review.rating ? 'text-yellow-400' : 'text-gray-300'}`}>
                            ★
                        </span>
                    ))}
                </div>
            </div>
            <div className="relative">
                <div className="absolute -top-2 -left-2 text-4xl text-brand-secondary/20 leading-none">❝</div>
                <p className="text-gray-700 text-sm leading-relaxed relative z-10 pl-4">{review.text}</p>
            </div>
        </div>
    );
};

const ReviewsSection: React.FC = () => {
    // Create three sets of reviews for three rows
    const row1Reviews = REVIEWS.slice(0, 4);
    const row2Reviews = REVIEWS.slice(4, 8);
    const row3Reviews = REVIEWS.slice(8, 12);

    return (
        <section className="py-16 bg-gradient-to-b from-brand-primary/5 to-white overflow-hidden">
            <div className="container mx-auto px-4 mb-12">
                <h2 className="text-3xl md:text-4xl font-bold text-center mb-3 text-brand-primary">
                    গ্রাহকদের মন্তব্য
                </h2>
                <p className="text-center text-gray-600 max-w-2xl mx-auto">
                    আমাদের সেবা ব্যবহার করা গ্রাহকদের প্রকৃত অভিজ্ঞতা এবং মতামত
                </p>
            </div>

            <div className="space-y-8">
                {/* Row 1 - Scrolls Right to Left */}
                <div className="scroll-container">
                    <div className="scroll-content scroll-rtl">
                        {[...row1Reviews, ...row1Reviews, ...row1Reviews].map((review, index) => (
                            <ReviewCard key={`row1-${index}`} review={review} />
                        ))}
                    </div>
                </div>

                {/* Row 2 - Scrolls Left to Right */}
                <div className="scroll-container">
                    <div className="scroll-content scroll-ltr">
                        {[...row2Reviews, ...row2Reviews, ...row2Reviews].map((review, index) => (
                            <ReviewCard key={`row2-${index}`} review={review} />
                        ))}
                    </div>
                </div>

                {/* Row 3 - Scrolls Right to Left */}
                <div className="scroll-container">
                    <div className="scroll-content scroll-rtl">
                        {[...row3Reviews, ...row3Reviews, ...row3Reviews].map((review, index) => (
                            <ReviewCard key={`row3-${index}`} review={review} />
                        ))}
                    </div>
                </div>
            </div>

            <style jsx>{`
        .scroll-container {
          width: 100%;
          overflow: hidden;
          position: relative;
        }

        .scroll-content {
          display: flex;
          width: fit-content;
          animation-timing-function: linear;
          animation-iteration-count: infinite;
        }

        .scroll-content:hover {
          animation-play-state: paused;
        }

        .scroll-rtl {
          animation: scrollRightToLeft 40s linear infinite;
        }

        .scroll-ltr {
          animation: scrollLeftToRight 40s linear infinite;
        }

        @keyframes scrollRightToLeft {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(-33.33%);
          }
        }

        @keyframes scrollLeftToRight {
          0% {
            transform: translateX(-33.33%);
          }
          100% {
            transform: translateX(0);
          }
        }

        .review-card {
          backdrop-filter: blur(10px);
        }
      `}</style>
        </section>
    );
};

export default ReviewsSection;
