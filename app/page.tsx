import SearchBar from '@/components/shared/SearchBar';
import ReviewsSection from '@/components/shared/ReviewsSection';
import Link from 'next/link';
import { sql } from '@/lib/db';
import Image from 'next/image';

const SERVICE_ICONS: Record<string, string> = {
  'প্লাম্বার': '/midea/icon_service_plumbing.png',
  'ইলেক্ট্রিশিয়ান': '/midea/icon_service_electrical.png',
  'গ্যাস সাপ্লাই': '/midea/icon_service_gas_supply.png',
  'হোম ক্লিনিং': '/midea/icon_service_cleaning.png',
  // Using emojis for services without generated icons
  'এসি রিপেয়ার': '❄️',
  'ফ্রিজ মেকানিক': '🧊',
  'ওয়াশিং মেশিন রিপেয়ার': '🌀',
  'কার্পেন্টার': '🪚',
  'মেসন': '🧱',
  'পেইন্টার': '🎨',
  'সিসিটিভি ইন্সটলেশন': '📹',
  'আইটি সাপোর্ট': '💻',
};

export default async function Home() {
  // Fetch popular services
  const servicesResult = await sql.query(`
    SELECT * FROM services 
    ORDER BY name
  `);
  const services = servicesResult.rows;

  return (
    <div className="min-h-screen bg-brand-bg font-sans text-brand-text">
      {/* Hero Section */}
      <section className="relative min-h-[350px] sm:min-h-[500px] md:min-h-[600px] flex flex-col items-center justify-center overflow-hidden">
        {/* Background Image */}
        <div className="absolute inset-0 z-0">
          <Image
            src="/midea/header_hero_bg.png"
            alt="MyCtgHub Hero"
            fill
            className="object-cover"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-r from-brand-primary/80 to-brand-secondary/60 mix-blend-multiply" />
        </div>
        {/* Content */}
        <div className="relative z-10 text-center px-4 w-full max-w-4xl mx-auto">
          <h1 className="text-3xl sm:text-4xl md:text-6xl font-extrabold text-white mb-6 drop-shadow-lg leading-tight">
            <span className="text-brand-accent">MyCtgHub</span>
            <br className="block md:hidden" />
            <span className="block md:inline md:ml-3">চট্টগ্রাম ভিত্তিক আপনার জনপ্রিয় সার্ভিস মার্কেটপ্লেস</span>
          </h1>
          <p className="text-lg sm:text-xl md:text-2xl text-white mb-10 max-w-3xl mx-auto drop-shadow-md">
            প্লাম্বার, ইলেকট্রিশিয়ান, এসি মেরামত ও আরো অনেক। শুধু চট্টগ্রামে।
          </p>
          <div className="max-w-2xl mx-auto mb-10">
            <SearchBar />
          </div>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link href="/search" className="bg-brand-accent hover:bg-yellow-500 text-brand-text font-bold py-3 px-8 rounded-full shadow-lg transition-transform hover:scale-105">
              সার্ভিস বুক করুন
            </Link>
            <Link href="/auth/register?role=provider" className="bg-white/10 backdrop-blur-sm border border-white/30 hover:bg-white/20 text-white font-bold py-3 px-8 rounded-full shadow-lg transition-transform hover:scale-105">
              সাপ্লায়ার হতে চান?
            </Link>
          </div>
        </div>
      </section>


      {/* Service Categories Grid */}
      <section className="container mx-auto px-4 py-16">
        <h2 className="text-3xl font-bold text-center mb-12 text-brand-primary">আমাদের সেবাসমূহ</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-6 max-w-7xl mx-auto">
          {[
            { name: 'AC Repair', dbName: 'এসি রিপেয়ার', icon: '/midea/live_icon/icon_service_ac_Repair.mp4', scale: 'scale-110' },
            { name: 'Appliance Installation', dbName: 'ফ্রিজ মেকানিক', icon: '/midea/live_icon/icon_service_Appliance_Installation.mp4', scale: 'scale-110' },
            { name: 'Electrical Work', dbName: 'ইলেক্ট্রিশিয়ান', icon: '/midea/live_icon/icon_service_electrical.mp4', scale: 'scale-110' },
            { name: 'Gas Supply', dbName: 'গ্যাস সাপ্লাই', icon: '/midea/live_icon/icon_service_gas_supply.mp4', scale: 'scale-110' },
            { name: 'Painting', dbName: 'পেইন্টার', icon: '/midea/live_icon/icon_service_Painting.mp4', scale: 'scale-110' },
            { name: 'Cleaning', dbName: 'হোম ক্লিনিং', icon: '/midea/live_icon/icon_service_cleaning.mp4', scale: 'scale-110' },
            { name: 'Plumbing', dbName: 'প্লাম্বার', icon: '/midea/live_icon/icon_service_plumbing.mp4', scale: 'scale-100' },
          ].map((item) => {
            const service = services.find((s: any) => s.name === item.dbName);
            return (
              <Link
                key={item.name}
                href={service ? `/search?service=${service.id}` : '/search'}
                className="group flex flex-col items-center justify-center p-4 transition-all duration-300 hover:-translate-y-1"
              >
                <div className="w-28 h-28 rounded-full bg-white shadow-md flex items-center justify-center mb-4 group-hover:shadow-xl group-hover:ring-4 ring-brand-primary/10 transition-all duration-300 overflow-hidden relative">
                  <video
                    src={item.icon}
                    autoPlay
                    loop
                    muted
                    playsInline
                    className={`w-full h-full object-cover transform ${item.scale}`}
                  />
                </div>
                <div className="font-semibold text-brand-text group-hover:text-brand-primary transition-colors text-center">
                  {item.name}
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="bg-gray-50/30 py-20 relative overflow-hidden">
        {/* Subtle Background Pattern */}
        <div className="absolute inset-0 opacity-[0.03]"
          style={{ backgroundImage: 'radial-gradient(#009688 1px, transparent 1px)', backgroundSize: '32px 32px' }}>
        </div>

        <div className="container mx-auto px-4 relative z-10">
          <div className="text-center mb-16 max-w-3xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-4">
              কেন <span className="text-brand-primary relative inline-block">
                MyCtgHub
                <svg className="absolute w-full h-3 -bottom-1 left-0 text-brand-secondary/30 -z-10" viewBox="0 0 100 10" preserveAspectRatio="none">
                  <path d="M0 5 Q 50 10 100 5" stroke="currentColor" strokeWidth="8" fill="none" />
                </svg>
              </span> বেছে নেবেন?
            </h2>
            <p className="text-gray-500 text-lg font-medium">
              আপনার দৈনন্দিন জীবনের সকল সেবা এখন এক ছাতার নিচে, সম্পূর্ণ বিশ্বস্ততার সাথে
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-7xl mx-auto">
            {/* Feature 1: Location */}
            <div className="group bg-white rounded-3xl p-8 text-center border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-2">
              <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-red-50 text-red-500 flex items-center justify-center transition-transform duration-300 group-hover:scale-110">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold mb-3 text-gray-800">চট্টগ্রাম-ভিত্তিক</h3>
              <p className="text-gray-500 font-medium">আপনার নিকটস্থ প্রোভাইডার</p>
            </div>

            {/* Feature 2: Trusted */}
            <div className="group bg-white rounded-3xl p-8 text-center border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-2">
              <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center transition-transform duration-300 group-hover:scale-110">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold mb-3 text-gray-800">বিশ্বাসযোগ্য</h3>
              <p className="text-gray-500 font-medium">যাচাই করা প্রোভাইডার</p>
            </div>

            {/* Feature 3: Easy Booking */}
            <div className="group bg-white rounded-3xl p-8 text-center border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-2">
              <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-green-50 text-green-600 flex items-center justify-center transition-transform duration-300 group-hover:scale-110">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold mb-3 text-gray-800">সহজ বুকিং</h3>
              <p className="text-gray-500 font-medium">দ্রুত সার্চ এবং শিডিউল</p>
            </div>

            {/* Feature 4: Secure Payment */}
            <div className="group bg-white rounded-3xl p-8 text-center border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-2">
              <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-orange-50 text-orange-500 flex items-center justify-center transition-transform duration-300 group-hover:scale-110">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold mb-3 text-gray-800">নিরাপদ পেমেন্ট</h3>
              <p className="text-gray-500 font-medium">ক্যাশ অন ডেলিভারি ও অনলাইন</p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="bg-white py-20 relative overflow-hidden">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-4">কিভাবে কাজ করে</h2>
            <p className="text-gray-500 text-lg">মাত্র ৪টি সহজ ধাপে আপনার কাঙ্ক্ষিত সেবা গ্রহণ করুন</p>
          </div>

          <div className="relative max-w-6xl mx-auto">
            {/* Connecting Line (Desktop) */}
            <div className="hidden md:block absolute top-1/2 left-0 w-full h-0.5 bg-gradient-to-r from-brand-primary/20 via-brand-secondary/20 to-brand-primary/20 -translate-y-1/2 border-t-2 border-dashed border-brand-primary/30 z-0"></div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-8 relative z-10">
              {/* Step 1 */}
              <div className="group relative">
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-lg hover:shadow-xl transition-all duration-300 text-center relative z-10">
                  <div className="w-20 h-20 mx-auto mb-6 bg-brand-primary/10 rounded-full flex items-center justify-center group-hover:bg-brand-primary group-hover:text-white transition-colors duration-300">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-brand-primary group-hover:text-white transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                  </div>
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 w-8 h-8 bg-brand-primary text-white rounded-full flex items-center justify-center font-bold border-4 border-white shadow-md">
                    ১
                  </div>
                  <h3 className="text-xl font-bold mb-2 text-gray-800">সার্ভিস নির্বাচন</h3>
                  <p className="text-gray-500 text-sm">আমাদের বিশাল তালিকা থেকে আপনার প্রয়োজনীয় সেবাটি খুঁজুন</p>
                </div>
              </div>

              {/* Step 2 */}
              <div className="group relative">
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-lg hover:shadow-xl transition-all duration-300 text-center relative z-10">
                  <div className="w-20 h-20 mx-auto mb-6 bg-brand-secondary/10 rounded-full flex items-center justify-center group-hover:bg-brand-secondary group-hover:text-white transition-colors duration-300">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-brand-secondary group-hover:text-white transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 w-8 h-8 bg-brand-secondary text-white rounded-full flex items-center justify-center font-bold border-4 border-white shadow-md">
                    ২
                  </div>
                  <h3 className="text-xl font-bold mb-2 text-gray-800">এলাকা ও সময়</h3>
                  <p className="text-gray-500 text-sm">আপনার সুবিধামত সময় এবং লোকেশন নির্ধারণ করুন</p>
                </div>
              </div>

              {/* Step 3 */}
              <div className="group relative">
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-lg hover:shadow-xl transition-all duration-300 text-center relative z-10">
                  <div className="w-20 h-20 mx-auto mb-6 bg-purple-50 rounded-full flex items-center justify-center group-hover:bg-purple-500 group-hover:text-white transition-colors duration-300">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-purple-500 group-hover:text-white transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 w-8 h-8 bg-purple-500 text-white rounded-full flex items-center justify-center font-bold border-4 border-white shadow-md">
                    ৩
                  </div>
                  <h3 className="text-xl font-bold mb-2 text-gray-800">বুকিং কনফার্ম</h3>
                  <p className="text-gray-500 text-sm">আমরা আপনাকে ভেরিফায়েড প্রোভাইডারের সাথে সংযুক্ত করব</p>
                </div>
              </div>

              {/* Step 4 */}
              <div className="group relative">
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-lg hover:shadow-xl transition-all duration-300 text-center relative z-10">
                  <div className="w-20 h-20 mx-auto mb-6 bg-green-50 rounded-full flex items-center justify-center group-hover:bg-green-500 group-hover:text-white transition-colors duration-300">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-green-500 group-hover:text-white transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 w-8 h-8 bg-green-500 text-white rounded-full flex items-center justify-center font-bold border-4 border-white shadow-md">
                    ৪
                  </div>
                  <h3 className="text-xl font-bold mb-2 text-gray-800">কাজ ও পেমেন্ট</h3>
                  <p className="text-gray-500 text-sm">কাজ শেষে সন্তুষ্ট হলে পেমেন্ট করুন এবং রেটিং দিন</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Reviews Section - Auto-scrolling */}
      <ReviewsSection />

      {/* Footer */}
      <footer className="bg-brand-text text-white py-12">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
            <div>
              <h3 className="text-2xl font-bold mb-4 text-brand-accent">MyCtgHub</h3>
              <p className="text-gray-400 mb-4">চট্টগ্রামের সবচেয়ে নির্ভরযোগ্য অনলাইন সার্ভিস মার্কেটপ্লেস।</p>
              <div className="flex gap-4">
                <div className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-brand-secondary cursor-pointer transition">f</div>
                <div className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-brand-secondary cursor-pointer transition">in</div>
              </div>
            </div>
            <div>
              <h4 className="text-xl font-bold mb-4">যোগাযোগ</h4>
              <ul className="space-y-2 text-gray-400">
                <li>📞 +৮৮০১২৩৪৫৬৭৮৯</li>
                <li>✉️ info@myctghub.com</li>
                <li>📍 জিইসি মোড়, চট্টগ্রাম</li>
              </ul>
            </div>
            <div>
              <h4 className="text-xl font-bold mb-4">ডাউনলোড করুন</h4>
              <p className="text-gray-400 mb-4 text-sm">আমাদের অ্যাপ ব্যবহার করে আরও সহজে সার্ভিস বুক করুন।</p>
              <div className="flex gap-4">
                <button className="bg-white/10 hover:bg-white/20 px-4 py-2 rounded-lg flex items-center gap-2 border border-white/20 transition"><span>🤖</span> Android</button>
                <button className="bg-white/10 hover:bg-white/20 px-4 py-2 rounded-lg flex items-center gap-2 border border-white/20 transition"><span>🍎</span> iOS</button>
              </div>
            </div>
          </div>
          <div className="border-t border-gray-800 pt-8 text-center text-gray-500 text-sm">
            <p>&copy; {new Date().getFullYear()} MyCtgHub. সর্বস্বত্ব সংরক্ষিত।</p>
            <div className="mt-2 space-x-4">
              <Link href="#" className="hover:text-brand-accent">গোপনীয়তা নীতি</Link>
              <Link href="#" className="hover:text-brand-accent">ব্যবহার শর্তাবলী</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
