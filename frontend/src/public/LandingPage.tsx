import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Building2, User, ArrowRight, ShieldCheck, Zap, Receipt, Sparkles, LogIn } from 'lucide-react';
import { BrandHeader } from '@/shared/components/BrandHeader';

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#f7faf8] flex flex-col justify-between">
      {/* Top Bar */}
      <header className="bg-white border-b border-[#e5ece8] px-6 py-4 flex items-center justify-between">
        <BrandHeader subtitle="Tenant &amp; Property Management SaaS" />
        <div className="flex items-center space-x-3">
          <Link
            to="/login"
            className="inline-flex items-center px-3.5 py-1.5 rounded-lg text-xs font-bold bg-[#165b33] text-white hover:bg-[#0f4024] transition-colors shadow-sm"
          >
            <LogIn className="w-3.5 h-3.5 mr-1.5" />
            <span>Sign In</span>
          </Link>
          <span className="hidden sm:inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-[#e8f4ec] text-[#1e6b42]">
            <Sparkles className="w-3.5 h-3.5 mr-1" />
            Indian Rental SaaS v2.0
          </span>
        </div>
      </header>

      {/* Main Hero & Selector */}
      <main className="max-w-5xl mx-auto px-4 py-12 flex-1 flex flex-col items-center justify-center">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h2 className="text-3xl md:text-4xl font-extrabold text-[#1c2b25] tracking-tight">
            Select Your Portal
          </h2>
          <p className="mt-3 text-base text-[#5c7167]">
            Welcome to House Of Dreams Realty. Choose how you would like to interact with the platform today.
          </p>
        </div>

        {/* Portals Grid */}
        <div className="grid md:grid-cols-2 gap-6 w-full max-w-3xl">
          {/* Owner Card */}
          <div 
            onClick={() => navigate('/login')}
            className="hod-card p-6 md:p-8 cursor-pointer hover:border-[#165b33] hover:shadow-md transition-all group relative overflow-hidden"
          >
            <div className="w-12 h-12 rounded-xl bg-[#e8f4ec] text-[#165b33] flex items-center justify-center mb-5 group-hover:scale-105 transition-transform">
              <Building2 className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-[#1c2b25] group-hover:text-[#165b33] transition-colors">
              Owner &amp; Manager Portal
            </h3>
            <p className="mt-2 text-sm text-[#5c7167] leading-relaxed">
              Manage properties, rooms, tenants, postpaid electricity calculations, manual collection entries, and financial reports.
            </p>
            <div className="mt-6 flex items-center text-sm font-semibold text-[#165b33]">
              <span>Sign In to Owner Portal</span>
              <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>

          {/* Tenant Card */}
          <div 
            onClick={() => navigate('/login')}
            className="hod-card p-6 md:p-8 cursor-pointer hover:border-[#165b33] hover:shadow-md transition-all group relative overflow-hidden"
          >
            <div className="w-12 h-12 rounded-xl bg-[#e8f4ec] text-[#165b33] flex items-center justify-center mb-5 group-hover:scale-105 transition-transform">
              <User className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-[#1c2b25] group-hover:text-[#165b33] transition-colors">
              Tenant Portal
            </h3>
            <p className="mt-2 text-sm text-[#5c7167] leading-relaxed">
              Check monthly rent dues, review postpaid electricity breakdown, download receipts, and submit maintenance complaints.
            </p>
            <div className="mt-6 flex items-center text-sm font-semibold text-[#165b33]">
              <span>Sign In to Tenant Portal</span>
              <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>
        </div>

        {/* Demo Credentials Box */}
        <div className="mt-10 bg-white border border-[#e5ece8] rounded-xl p-5 max-w-2xl w-full text-xs text-[#5c7167]">
          <div className="flex items-center space-x-2 text-[#1c2b25] font-semibold mb-2">
            <ShieldCheck className="w-4 h-4 text-[#165b33]" />
            <span>Pre-seeded Demo Accounts (Click to test instantly on Login page)</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="p-2.5 bg-[#f7faf8] rounded-lg">
              <span className="font-semibold block text-[#1c2b25]">Owner</span>
              <p>vikram@hodrealty.in</p>
              <p className="text-[10px] text-gray-500">Password@123</p>
            </div>
            <div className="p-2.5 bg-[#f7faf8] rounded-lg">
              <span className="font-semibold block text-[#1c2b25]">Property Manager</span>
              <p>sneha@hodrealty.in</p>
              <p className="text-[10px] text-gray-500">Password@123</p>
            </div>
            <div className="p-2.5 bg-[#f7faf8] rounded-lg">
              <span className="font-semibold block text-[#1c2b25]">Tenant</span>
              <p>aarav@example.com</p>
              <p className="text-[10px] text-gray-500">Password@123</p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="text-center py-4 border-t border-[#e5ece8] bg-white text-xs text-[#5c7167]">
        House Of Dreams Realty • Tenant &amp; Property Management Platform
      </footer>
    </div>
  );
};
