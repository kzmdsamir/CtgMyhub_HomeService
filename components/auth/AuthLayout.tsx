'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Quote } from 'lucide-react';

interface AuthLayoutProps {
    children: React.ReactNode;
    title: string;
    subtitle: string;
}

export default function AuthLayout({ children, title, subtitle }: AuthLayoutProps) {
    return (
        <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-white">
            {/* Left Column: Hero Image & Branding (Desktop Only) */}
            <div className="hidden lg:relative lg:flex flex-col justify-between bg-brand-primary/90 text-white overflow-hidden p-12">
                {/* Background Image */}
                <div className="absolute inset-0 z-0">
                    <Image
                        src="/midea/auth_hero_v2.png"
                        alt="Service Professionals"
                        fill
                        className="object-cover"
                        priority
                    />
                    {/* Stronger gradient for text readability */}
                    <div className="absolute inset-0 bg-gradient-to-t from-brand-primary/95 via-brand-primary/40 to-brand-primary/60 mix-blend-multiply" />
                    <div className="absolute inset-0 bg-black/10" />
                </div>

                {/* Top: Logo */}
                <div className="relative z-10">
                    <Link href="/" className="flex items-center gap-4 group w-fit">
                        <div className="relative w-12 h-12 rounded-2xl overflow-hidden bg-white/10 backdrop-blur-md border border-white/20 p-1 shadow-2xl">
                            <div className="w-full h-full bg-white rounded-xl flex items-center justify-center shadow-inner">
                                <span className="text-2xl font-extrabold text-brand-primary">M</span>
                            </div>
                        </div>
                        <div className="flex flex-col">
                            <span className="text-3xl font-bold text-white tracking-tight drop-shadow-md">MyCtgHub</span>
                            <span className="text-xs font-medium text-white/80 tracking-widest uppercase">Trusted Service Partner</span>
                        </div>
                    </Link>
                </div>

                {/* Bottom: Testimonial/Trust Signal */}
                <div className="relative z-10 max-w-lg">
                    <div className="mb-6 text-brand-accent drop-shadow-lg">
                        <Quote size={48} className="opacity-90" />
                    </div>
                    <blockquote className="text-3xl font-serif leading-tight mb-8 font-medium drop-shadow-md">
                        "Reliable, skilled, and incredibly professional. Finding the right help for my home has never been easier."
                    </blockquote>
                    <div className="flex items-center gap-4 bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/10 w-fit">
                        <div className="flex -space-x-3">
                            {[1, 2, 3].map((i) => (
                                <div key={i} className={`w-10 h-10 rounded-full border-2 border-brand-primary bg-gray-200 bg-[url('https://i.pravatar.cc/100?img=${i + 10}')] bg-cover`} />
                            ))}
                        </div>
                        <div>
                            <div className="font-bold text-lg leading-none">10,000+</div>
                            <div className="text-white/80 text-xs font-medium mt-1">Trusted Homeowners</div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Right Column: Auth Form */}
            <div className="relative flex flex-col justify-center px-4 py-12 sm:px-6 lg:px-20 xl:px-24 bg-gray-50">
                {/* Mobile Logo (Visible only on small screens) */}
                <div className="lg:hidden absolute top-6 left-6">
                    <Link href="/" className="flex items-center gap-2">
                        <span className="text-2xl font-bold text-brand-primary">MyCtgHub</span>
                    </Link>
                </div>

                <div className="w-full max-w-md mx-auto space-y-8 bg-white p-8 md:p-12 rounded-3xl shadow-sm border border-gray-100">
                    <div className="text-center md:text-left">
                        <h2 className="text-3xl font-bold tracking-tight text-gray-900">{title}</h2>
                        <p className="mt-2 text-sm text-gray-600">{subtitle}</p>
                    </div>

                    <div className="mt-8">
                        {children}
                    </div>
                </div>

                {/* Footer links or copyright could go here */}
            </div>
        </div>
    );
}
