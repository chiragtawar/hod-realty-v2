import React, { useEffect, useState } from 'react';
import { Download, Smartphone, CheckCircle2, Share } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export const InstallAppCard: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isStandalone, setIsStandalone] = useState(false);
  const [isIos, setIsIos] = useState(false);
  const [installedNow, setInstalledNow] = useState(false);

  useEffect(() => {
    const standalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as any).standalone === true;
    setIsStandalone(standalone);

    const ua = window.navigator.userAgent.toLowerCase();
    setIsIos(/iphone|ipad|ipod/.test(ua));

    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  if (isStandalone && compact) return null;

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const res = await deferredPrompt.userChoice;
    if (res.outcome === 'accepted') {
      setInstalledNow(true);
      setDeferredPrompt(null);
    }
  };

  return (
    <div className="hod-card p-4 space-y-2.5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[var(--hod-primary-soft)] text-[var(--primary)] flex items-center justify-center flex-shrink-0">
            <Smartphone className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[var(--text-primary)]">Install HOD Realty App</h3>
            <p className="text-xs text-[var(--text-muted)]">
              Launch from your home screen or desktop with offline read access.
            </p>
          </div>
        </div>

        {isStandalone || installedNow ? (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Installed
          </span>
        ) : deferredPrompt ? (
          <button type="button" onClick={handleInstall} className="btn-primary text-xs py-2 px-3.5 min-h-[38px] gap-1.5">
            <Download className="w-4 h-4" />
            <span>Install App</span>
          </button>
        ) : null}
      </div>

      {!isStandalone && !deferredPrompt && (
        <div className="p-2.5 rounded-lg bg-[var(--surface-background)] border border-[var(--border-color)] text-xs text-[var(--text-secondary)]">
          {isIos ? (
            <p className="flex flex-wrap items-center gap-1">
              On iPhone/iPad Safari: tap <Share className="w-3.5 h-3.5 inline text-[var(--primary)]" />{' '}
              <strong>Share</strong> → <strong>Add to Home Screen</strong>.
            </p>
          ) : (
            <p>
              In Chrome or Edge: open the browser menu (⋮) and choose <strong>Install HOD Realty</strong> (or click the install icon in the address bar).
            </p>
          )}
        </div>
      )}
    </div>
  );
};
