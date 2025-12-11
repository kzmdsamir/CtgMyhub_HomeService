import Link from 'next/link';
import { Phone, Calendar, Shield, Clock, Users } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="mt-auto">
      {/* CTA Section - Matching the Reference Image */}
      <div className="bg-[#003B30] text-white py-16 relative overflow-hidden">
        {/* Decorative Circle/Blob */}
        <div className="absolute top-0 left-0 w-64 h-64 bg-[#004d40] rounded-full -translate-x-1/2 -translate-y-1/2 opacity-50"></div>

        <div className="container mx-auto px-4 text-center relative z-10">
          <h2 className="text-3xl md:text-5xl font-bold mb-6">
            চট্টগ্রামের বিশ্বস্ত হাত <br className="hidden md:block" />
            আপনার দরজায়।
          </h2>
          <p className="text-gray-300 mb-10 text-sm md:text-base max-w-2xl mx-auto">
            MyCtgHub – চট্টগ্রামবাসীর জন্য তৈরি বিশ্বস্ত অনলাইন সার্ভিস মার্কেটপ্লেস। আমরা আপনার পছন্দের এলাকার যাচাইকৃত ও দক্ষ ইলেকট্রিশিয়ান, প্লাম্বার, এসি টেকনিশিয়ানসহ সকল ঘরোয়া সার্ভিস প্রোভাইডারকে আপনার দরজার সামনে নিয়ে আসি। সহজ বুকিং, সঠিক মূল্য, এবং স্থানীয় আস্থার সংযোগ – সবকিছু এক প্ল্যাটফর্মে।
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center max-w-lg mx-auto mb-12">
            <Link href="/search" className="w-full sm:w-auto flex-1 bg-white text-[#003B30] font-bold py-4 px-8 rounded-xl hover:bg-gray-100 transition-colors flex items-center justify-center gap-2 text-lg">
              <Calendar className="w-5 h-5" />
              Book Your Service Now
            </Link>
            <a href="tel:01929600600" className="w-full sm:w-auto flex-1 border border-white/30 bg-[#002f26] text-white font-bold py-4 px-8 rounded-xl hover:bg-[#00251e] transition-colors flex items-center justify-center gap-2 text-lg">
              <Phone className="w-5 h-5" />
              01884382430
            </a>
          </div>

          {/* Trust Badges */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 border-t border-white/10 pt-12 max-w-4xl mx-auto">
            <div className="flex flex-col items-center gap-3">
              <div className="bg-white p-3 rounded-full text-[#003B30]">
                <Users className="w-8 h-8" />
              </div>
              <div>
                <h4 className="font-bold text-lg">Verified Providers</h4>
                <p className="text-sm text-gray-400">Skilled & Professional</p>
              </div>
            </div>
            <div className="flex flex-col items-center gap-3">
              <div className="bg-white p-3 rounded-full text-[#003B30]">
                <Shield className="w-8 h-8" />
              </div>
              <div>
                <h4 className="font-bold text-lg">100% Safe</h4>
                <p className="text-sm text-gray-400">Background Checked</p>
              </div>
            </div>
            <div className="flex flex-col items-center gap-3">
              <div className="bg-white p-3 rounded-full text-[#003B30]">
                <Clock className="w-8 h-8" />
              </div>
              <div>
                <h4 className="font-bold text-lg">Flexible Time</h4>
                <p className="text-sm text-gray-400">Book Anytime</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="bg-[#00251e] text-white pt-16 pb-8 border-t border-white/5">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
            <div>
              <h3 className="text-2xl font-bold mb-6 text-brand-accent">MyCtgHub</h3>
              <p className="text-gray-400 mb-6 leading-relaxed">
                চট্টগ্রামের সবচেয়ে নির্ভরযোগ্য অনলাইন সার্ভিস মার্কেটপ্লেস। আপনার দৈনন্দিন জীবনের সকল সেবা এখন এক ছাতার নিচে।
              </p>
            </div>

            <div>
              <h4 className="text-lg font-semibold mb-6">দ্রুত লিঙ্ক</h4>
              <ul className="space-y-3 text-gray-400">
                <li><Link href="/search" className="hover:text-brand-accent transition-colors">সকল সার্ভিস</Link></li>
                <li><Link href="/auth/login" className="hover:text-brand-accent transition-colors">লগ ইন</Link></li>
                <li><Link href="/auth/register" className="hover:text-brand-accent transition-colors">রেজিস্ট্রেশন</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="text-lg font-semibold mb-6">যোগাযোগ</h4>
              <ul className="space-y-3 text-gray-400">
                <li className="flex items-center gap-3">
                  <Phone className="w-4 h-4" />
                  <span>+880 1884382430</span>
                </li>
                <li className="flex items-center gap-3">
                  <span className="text-lg">✉️</span>
                  <span>support@myctghub.com</span>
                </li>
                <li className="flex items-center gap-3">
                  <span className="text-lg">📍</span>
                  <span>চট্টগ্রাম</span>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-lg font-semibold mb-6">অ্যাপ ডাউনলোড করুন</h4>
              <div className="space-y-3">
                <button className="w-full bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg p-3 flex items-center gap-3 transition-colors group">
                  <div className="text-2xl">🤖</div>
                  <div className="text-left">
                    <div className="text-[10px] uppercase tracking-wider text-gray-400 font-semibold group-hover:text-brand-accent">Get it on</div>
                    <div className="font-bold">Google Play</div>
                  </div>
                </button>
                <button className="w-full bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg p-3 flex items-center gap-3 transition-colors group">
                  <div className="text-2xl">🍎</div>
                  <div className="text-left">
                    <div className="text-[10px] uppercase tracking-wider text-gray-400 font-semibold group-hover:text-brand-accent">Download on the</div>
                    <div className="font-bold">App Store</div>
                  </div>
                </button>
              </div>
            </div>
          </div>

          <div className="border-t border-white/10 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-gray-500">
            <p>&copy; {new Date().getFullYear()} MyCtgHub. সর্বস্বত্ব সংরক্ষিত।</p>
            <div className="flex gap-6">
              <Link href="#" className="hover:text-white transition-colors">Privacy Policy</Link>
              <Link href="#" className="hover:text-white transition-colors">Terms of Service</Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
