import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { getAllLocations } from '@/lib/chittagong-locations';

const SERVICES_MAP: Record<string, any> = {
    'plumber': { id: 1, name: 'Plumbing Service', icon: '🔧', desc: 'Expert plumbers for leak repairs and installation.' },
    'প্লাম্বার': { id: 1, name: 'Plumbing Service', icon: '🔧', desc: 'Expert plumbers for leak repairs and installation.' },
    'electric': { id: 2, name: 'Electrical Service', icon: '⚡', desc: 'Certified electricians for all home wiring needs.' },
    'ইলেক্ট্রিশিয়ান': { id: 2, name: 'Electrical Service', icon: '⚡', desc: 'Certified electricians for all home wiring needs.' },
    'ac': { id: 5, name: 'AC Repair', icon: '❄️', desc: 'Professional AC servicing and repair.' },
    'এসি': { id: 5, name: 'AC Repair', icon: '❄️', desc: 'Professional AC servicing and repair.' },
    'clean': { id: 4, name: 'Home Cleaning', icon: '🧹', desc: 'Deep cleaning services for your home.' },
    'ক্লিনিং': { id: 4, name: 'Home Cleaning', icon: '🧹', desc: 'Deep cleaning services for your home.' },
};

const LOCATION_KEYWORD_MAP: Record<string, string> = {
    'agrabad': 'আগ্রাবাদ',
    'gec': 'জিইসি মোড়',
    'nasirabad': 'নাসিরাবাদ',
    'halishahar': 'হালিশহর',
    'chawkbazar': 'চকবাজার',
    'new market': 'নিউ মার্কেট',
    'kotwali': 'কোতোয়ালী', // Note: Kotwali might not be in the list, need to check or map to nearest
    'khulshi': 'খুলশী',
    'আগ্রাবাদ': 'আগ্রাবাদ',
    'জিইসি': 'জিইসি মোড়',
    'নিউ মার্কেট': 'নিউ মার্কেট',
};

export async function POST(req: Request) {
    try {
        const { message } = await req.json();
        const lowerMessage = message.toLowerCase();

        let reply = '';
        let type = 'text';
        let data = null;

        // 1. Extract Context (Service & Location)
        let detectedService = null;
        let detectedLocationName = null;
        let detectedLocationData = null;

        // Detect Service
        for (const [key, value] of Object.entries(SERVICES_MAP)) {
            if (lowerMessage.includes(key)) {
                detectedService = value;
                break;
            }
        }

        // Detect Location
        const allLocations = getAllLocations();
        for (const [key, banglaName] of Object.entries(LOCATION_KEYWORD_MAP)) {
            if (lowerMessage.includes(key)) {
                detectedLocationName = banglaName;
                // Find the full location object with lat/lng
                detectedLocationData = allLocations.find(l => l.area === banglaName);
                break;
            }
        }

        // 2. Logic Engine
        // Handle specific quick reply buttons first
        if (lowerMessage.includes('emergency service') || lowerMessage.includes('জরুরি সাহায্য')) {
            reply = '🚨 জরুরি সেবা প্রয়োজন? আমি সাহায্য করছি।\n\nআপনার কোন জরুরি সেবা দরকার?\n• ইলেকট্রিশিয়ান (বিদ্যুৎ সমস্যা)\n• প্লাম্বার (পানি লিকেজ)\n• এসি মেকানিক (এসি সমস্যা)\n\nসার্ভিসের নাম লিখুন বাএলাকা উল্লেখ করুন।';
        } else if (lowerMessage.includes('home services') || lowerMessage.includes('গৃহস্থালী সেবা')) {
            reply = '🏠 গৃহস্থালী সেবা সমূহ:\n\n• 🔧 প্লাম্বিং সার্ভিস\n• ⚡ ইলেকট্রিশিয়ান\n• ❄️ এসি মেরামত\n• 🧹 বাসা পরিষ্কার\n• 🎨 পেইন্টিং সার্ভিস\n\nকোন সেবা নিতে চান? সার্ভিসের নাম লিখুন।';
        } else if (lowerMessage.includes('show all services') || lowerMessage.includes('সকল সেবা দেখুন')) {
            reply = '📋 আমাদের সকল সেবা:\n\n🔧 প্লাম্বিং | ⚡ ইলেকট্রিশিয়ান | ❄️ এসি মেরামত | 🧹 হোম ক্লিনিং | 🎨 পেইন্টিং | 🪜 কার্পেন্টার | 🔩 অ্যাপ্লায়েন্স মেরামত\n\nকোনটি প্রয়োজন? নাম লিখুন বা হোম পেজ থেকে ব্রাউজ করুন।';
        } else if (lowerMessage.includes('find near me') || lowerMessage.includes('কাছাকাছি খুঁজুন')) {
            reply = '📍 আপনার কাছাকাছি সার্ভিস প্রদানকারী খুঁজতে:\n\n১. প্রথমে কোন সেবা দরকার তা বলুন (যেমন: প্লাম্বার)\n২. তারপর আপনার এলাকা বলুন (যেমন: আগ্রাবাদ, জিইসি, খুলশী)\n\nএখন শুরু করুন - কোন সেবা প্রয়োজন?';
        } else if (lowerMessage.includes('pricing info') || lowerMessage.includes('মূল্য তালিকা')) {
            reply = '💰 সেবার মূল্য:\n\nপ্রতিটি সেবার মূল্য ঘণ্টা হিসাবে নির্ধারিত:\n• প্লাম্বার: ৳300-500/ঘণ্টা\n• ইলেকট্রিশিয়ান: ৳350-600/ঘণ্টা\n• এসি মেরামত: ৳500-800/ঘণ্টা\n• হোম ক্লিনিং: ৳250-400/ঘণ্টা\n\nসঠিক মূল্য জানতে সেবা নির্বাচন করুন।';
        } else if (lowerMessage.includes('contact support') || lowerMessage.includes('সাপোর্ট টিম')) {
            reply = '📞 সাপোর্ট টিমের সাথে যোগাযোগ:\n\n📱 ফোন: +880 1XXX-XXXXXX\n📧 ইমেইল: support@myctghub.com\n🕐 সময়: সকাল ৯টা - রাত ৯টা\n\nবা আমাকে আপনার সমস্যা বলুন, আমি সাহায্য করার চেষ্টা করব!';
        } else if (detectedService) {
            if (detectedLocationName && detectedLocationData) {
                // Full Match: Service + Location -> Show Service Card
                reply = `Great! I found ${detectedService.name} providers in ${detectedLocationName}. Would you like to book now?`;
                type = 'service_card';
                data = {
                    id: detectedService.id,
                    name: detectedService.name,
                    icon: detectedService.icon,
                    description: detectedService.desc,
                    location: detectedLocationName,
                    lat: detectedLocationData.lat,
                    lng: detectedLocationData.lng
                };
            } else if (detectedLocationName && !detectedLocationData) {
                // Location matched keyword but not found in DB (fallback)
                reply = `I found ${detectedService.name}, but I couldn't pinpoint the exact coordinates for ${detectedLocationName}. Please try searching from the home page.`;
            } else {
                // Partial Match: Service only -> Ask for Location
                reply = `I see you need ${detectedService.name}. Which area in Chittagong are you in? (e.g., Agrabad, GEC)`;
            }
        } else if (lowerMessage.includes('price') || lowerMessage.includes('dam') || lowerMessage.includes('cost') || lowerMessage.includes('খরচ')) {
            reply = 'Service charges depend on the specific task. Please select a service to see estimated prices.';
        } else if (lowerMessage.includes('hello') || lowerMessage.includes('hi') || lowerMessage.includes('salam') || lowerMessage.includes('সালাম')) {
            reply = 'Wa alaikum assalam! Welcome to MyCtgHub. How can I help you today?';
        } else if (lowerMessage.includes('popular') || lowerMessage.includes('জনপ্রিয়')) {
            reply = 'Our most popular services are AC Repair, Plumbing, and Home Cleaning. Which one do you need?';
        } else {
            reply = 'I am not sure I understood. Could you please specify the service you are looking for? (e.g., "AC repair", "Plumber")';
        }

        // Simulate network delay for realism
        await new Promise(resolve => setTimeout(resolve, 800));

        return NextResponse.json({ reply, type, data });
    } catch (error) {
        console.error('Chat API Error:', error);
        return NextResponse.json(
            { error: 'Internal Server Error' },
            { status: 500 }
        );
    }
}
