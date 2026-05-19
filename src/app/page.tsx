import { Chatbot } from '@/components/Chatbot';
import { Building2, Search, Target, Award } from 'lucide-react';
import Link from 'next/link';

export default function Home() {
  return (
    <main className="min-h-screen bg-white">
      {/* Navbar */}
      <nav className="fixed w-full z-40 bg-white/80 backdrop-blur-md border-b border-gray-100 transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <div className="flex items-center gap-2">
              <div className="bg-[#0b1f3c] p-2 rounded-lg">
                <Building2 className="text-yellow-400 w-6 h-6" />
              </div>
              <span className="font-bold text-2xl tracking-tight text-[#0b1f3c]">PrimeHoldings</span>
            </div>
            <div className="hidden md:flex items-center space-x-8">
              <a href="#" className="text-gray-600 hover:text-[#0b1f3c] font-medium transition-colors">Properties</a>
              <a href="#" className="text-gray-600 hover:text-[#0b1f3c] font-medium transition-colors">Agents</a>
              <a href="#" className="text-gray-600 hover:text-[#0b1f3c] font-medium transition-colors">About</a>
              <Link href="/dashboard" className="bg-[#0b1f3c] hover:bg-blue-900 text-white px-5 py-2.5 rounded-full font-medium transition-all shadow-md hover:shadow-lg">
                Admin Login
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-r from-[#0b1f3c]/90 to-[#0b1f3c]/70 z-10"></div>
          <img 
            src="https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&q=80&w=2000" 
            alt="Luxury home exterior" 
            className="w-full h-full object-cover"
          />
        </div>
        <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-white">
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-8 drop-shadow-lg">
            Discover Your <span className="text-yellow-400">Dream Home</span>
          </h1>
          <p className="mt-4 text-xl md:text-2xl max-w-3xl mx-auto font-light text-gray-200 mb-10 drop-shadow">
            Experience luxury living with our curated selection of premium properties. Your journey to the perfect home starts right here.
          </p>
          <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
            <button className="bg-yellow-500 hover:bg-yellow-400 text-[#0b1f3c] px-8 py-4 rounded-full font-bold text-lg transition-colors shadow-xl w-full sm:w-auto">
              Browse Properties
            </button>
            <button className="bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/30 text-white px-8 py-4 rounded-full font-bold text-lg transition-all w-full sm:w-auto">
              Contact an Agent
            </button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 hover:shadow-xl transition-shadow text-center">
              <div className="mx-auto bg-blue-50 w-16 h-16 rounded-full flex items-center justify-center mb-6">
                <Search className="w-8 h-8 text-[#0b1f3c]" />
              </div>
              <h3 className="text-xl font-bold text-[#0b1f3c] mb-3">Smart Search</h3>
              <p className="text-gray-600">Find exactly what you're looking for with our AI-powered property matching system.</p>
            </div>
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 hover:shadow-xl transition-shadow text-center">
              <div className="mx-auto bg-yellow-50 w-16 h-16 rounded-full flex items-center justify-center mb-6">
                <Target className="w-8 h-8 text-yellow-500" />
              </div>
              <h3 className="text-xl font-bold text-[#0b1f3c] mb-3">Prime Locations</h3>
              <p className="text-gray-600">Exclusive access to off-market properties in the most sought-after neighborhoods.</p>
            </div>
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 hover:shadow-xl transition-shadow text-center">
              <div className="mx-auto bg-blue-50 w-16 h-16 rounded-full flex items-center justify-center mb-6">
                <Award className="w-8 h-8 text-[#0b1f3c]" />
              </div>
              <h3 className="text-xl font-bold text-[#0b1f3c] mb-3">Expert Agents</h3>
              <p className="text-gray-600">Our award-winning team is dedicated to providing you with a seamless experience.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Chatbot Integration */}
      <Chatbot />
    </main>
  );
}
