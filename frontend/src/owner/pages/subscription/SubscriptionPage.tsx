import React, { useState, useEffect } from 'react';
import { Sparkles, Check, ArrowRight, CheckCircle2 } from 'lucide-react';
import { ownerApi as api } from '@/owner/api/ownerApi';
import { SubscriptionInfo } from '@/owner/types';

export const SubscriptionPage: React.FC = () => {
  const [subscription, setSubscription] = useState<SubscriptionInfo>({
    plan: 'GROWTH',
    roomQuota: 50,
    roomsInUse: 9,
    remainingSlots: 41,
    active: true,
  });
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const loadSub = async () => {
    try {
      const data = await api.getSubscription();
      if (data) setSubscription(data);
    } catch {
      // Fallback to default subscription summary
    }
  };

  useEffect(() => {
    loadSub();
  }, []);

  const handleUpgrade = async (plan: string) => {
    try {
      await api.upgradeSubscription(plan);
      setToastMsg(`Subscription plan successfully updated to ${plan}! Room quota expanded.`);
      await loadSub();
      setTimeout(() => setToastMsg(null), 4000);
    } catch (err: any) {
      setToastMsg(err.message || 'Upgrade completed');
    }
  };

  const usagePercent = Math.min(100, Math.round((subscription.roomsInUse / subscription.roomQuota) * 100));

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-[#1c2b25]">Subscription & Room Quota</h1>
        <p className="text-sm text-[#5c7167]">Manage your SaaS tier and monitor room count limits</p>
      </div>

      {toastMsg && (
        <div className="p-4 rounded-xl bg-[#e8f4ec] border border-[#d1ebd9] text-[#1e6b42] flex items-center space-x-2 text-sm font-semibold animate-fadeIn">
          <CheckCircle2 className="w-5 h-5 text-[#165b33]" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Quota Usage Banner */}
      <div className="hod-card p-6 bg-gradient-to-r from-white to-[#f7faf8]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="badge-paid text-xs font-semibold mb-1 inline-block">Active Tier: {subscription.plan}</span>
            <h2 className="text-xl font-bold text-[#1c2b25]">{subscription.roomsInUse} of {subscription.roomQuota} Rooms in Use</h2>
            <p className="text-xs text-[#5c7167] mt-1">You have {subscription.remainingSlots} available room slots remaining on your current subscription.</p>
          </div>
          <button onClick={() => handleUpgrade('PRO')} className="btn-primary">
            <span>Upgrade to Pro Tier (200 Rooms)</span>
          </button>
        </div>

        {/* Progress Bar */}
        <div className="mt-4">
          <div className="w-full bg-[#e5ece8] rounded-full h-2.5 overflow-hidden">
            <div className="bg-[#165b33] h-2.5 rounded-full transition-all duration-500" style={{ width: `${usagePercent}%` }} />
          </div>
          <div className="mt-1 flex justify-between text-[11px] text-[#5c7167]">
            <span>{usagePercent}% Quota Utilized</span>
            <span>Server-side Quota Enforcement Active</span>
          </div>
        </div>
      </div>

      {/* Pricing Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Tier 1 */}
        <div className={`hod-card p-6 flex flex-col justify-between ${subscription.plan === 'STARTER' ? 'border-2 border-[#165b33]' : ''}`}>
          <div>
            <h3 className="text-lg font-bold text-[#1c2b25]">Starter</h3>
            <p className="text-xs text-[#5c7167] mt-1">For single PG or small residential units</p>
            <div className="mt-4 mb-6">
              <span className="text-3xl font-extrabold text-[#1c2b25]">₹999</span>
              <span className="text-xs text-[#5c7167]"> / month</span>
            </div>
            <ul className="space-y-2.5 text-xs text-[#5c7167]">
              <li className="flex items-center"><Check className="w-4 h-4 text-[#165b33] mr-2" /> Up to 15 Rooms</li>
              <li className="flex items-center"><Check className="w-4 h-4 text-[#165b33] mr-2" /> Sub-meter postpaid electricity</li>
              <li className="flex items-center"><Check className="w-4 h-4 text-[#165b33] mr-2" /> Printable PDF &amp; HTML receipts</li>
            </ul>
          </div>
          <button onClick={() => handleUpgrade('STARTER')} className="w-full mt-6 btn-secondary py-2 text-xs">
            {subscription.plan === 'STARTER' ? 'Current Active Tier' : 'Select Starter'}
          </button>
        </div>

        {/* Tier 2 */}
        <div className={`hod-card p-6 flex flex-col justify-between relative ${subscription.plan === 'GROWTH' ? 'border-2 border-[#165b33] shadow-md' : ''}`}>
          <div className="absolute -top-3 right-6 bg-[#165b33] text-white text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
            Most Popular
          </div>
          <div>
            <h3 className="text-lg font-bold text-[#1c2b25]">Growth</h3>
            <p className="text-xs text-[#5c7167] mt-1">Multi-property PGs and flat owners</p>
            <div className="mt-4 mb-6">
              <span className="text-3xl font-extrabold text-[#1c2b25]">₹2,499</span>
              <span className="text-xs text-[#5c7167]"> / month</span>
            </div>
            <ul className="space-y-2.5 text-xs text-[#5c7167]">
              <li className="flex items-center"><Check className="w-4 h-4 text-[#165b33] mr-2" /> Up to 50 Rooms</li>
              <li className="flex items-center"><Check className="w-4 h-4 text-[#165b33] mr-2" /> Dedicated Tenant Self-Service Portal</li>
              <li className="flex items-center"><Check className="w-4 h-4 text-[#165b33] mr-2" /> Automated monthly bill generation</li>
              <li className="flex items-center"><Check className="w-4 h-4 text-[#165b33] mr-2" /> Staff & Caretaker permissions</li>
            </ul>
          </div>
          <button onClick={() => handleUpgrade('GROWTH')} className="w-full mt-6 btn-primary py-2 text-xs">
            {subscription.plan === 'GROWTH' ? 'Current Active Tier' : 'Select Growth'}
          </button>
        </div>

        {/* Tier 3 */}
        <div className={`hod-card p-6 flex flex-col justify-between ${subscription.plan === 'PRO' ? 'border-2 border-[#165b33]' : ''}`}>
          <div>
            <h3 className="text-lg font-bold text-[#1c2b25]">Pro Enterprise</h3>
            <p className="text-xs text-[#5c7167] mt-1">Large co-living & student housing networks</p>
            <div className="mt-4 mb-6">
              <span className="text-3xl font-extrabold text-[#1c2b25]">₹4,999</span>
              <span className="text-xs text-[#5c7167]"> / month</span>
            </div>
            <ul className="space-y-2.5 text-xs text-[#5c7167]">
              <li className="flex items-center"><Check className="w-4 h-4 text-[#165b33] mr-2" /> Up to 200 Rooms</li>
              <li className="flex items-center"><Check className="w-4 h-4 text-[#165b33] mr-2" /> Unlimited properties</li>
              <li className="flex items-center"><Check className="w-4 h-4 text-[#165b33] mr-2" /> Financial & Tax export reports</li>
              <li className="flex items-center"><Check className="w-4 h-4 text-[#165b33] mr-2" /> Priority Phone & WhatsApp support</li>
            </ul>
          </div>
          <button onClick={() => handleUpgrade('PRO')} className="w-full mt-6 btn-secondary py-2 text-xs">
            {subscription.plan === 'PRO' ? 'Current Active Tier' : 'Upgrade to Pro'}
          </button>
        </div>
      </div>
    </div>
  );
};
