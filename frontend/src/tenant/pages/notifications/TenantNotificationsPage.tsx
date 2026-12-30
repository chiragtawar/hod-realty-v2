import React, { useState, useEffect } from 'react';
import { Bell, ReceiptText, Wrench, Info } from 'lucide-react';
import { tenantApi } from '@/tenant/api/tenantApi';
import { TenantNotification } from '@/tenant/types';

export const TenantNotificationsPage: React.FC = () => {
  const [notifications, setNotifications] = useState<TenantNotification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    tenantApi
      .getNotifications()
      .then((res) => setNotifications(res || []))
      .catch(() => setNotifications([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-[#1c2b25]">Notifications</h1>
        <p className="text-sm text-[#5c7167]">Billing reminders, payment receipts, and property notices</p>
      </div>

      <div className="space-y-3">
        {loading ? (
          <div className="hod-card p-8 text-center text-sm text-[#5c7167]">Loading notifications...</div>
        ) : notifications.length === 0 ? (
          <div className="hod-card p-10 text-center">
            <Bell className="w-10 h-10 text-[#5c7167]/50 mx-auto mb-3" />
            <h3 className="text-sm font-bold text-[#1c2b25]">No notifications</h3>
          </div>
        ) : (
          notifications.map((n) => (
            <div key={n.id} className="hod-card p-4 flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-hod-soft flex items-center justify-center flex-shrink-0">
                {n.type === 'BILL' || n.type === 'RECEIPT' ? (
                  <ReceiptText className="w-4 h-4" />
                ) : n.type === 'MAINTENANCE' ? (
                  <Wrench className="w-4 h-4" />
                ) : (
                  <Info className="w-4 h-4" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-[#1c2b25]">{n.title}</h3>
                  <span className="text-[11px] text-[#5c7167] flex-shrink-0">{n.date}</span>
                </div>
                <p className="text-xs text-[#5c7167] mt-1">{n.message}</p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
