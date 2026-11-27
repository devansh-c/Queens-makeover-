import React, { useState } from 'react';
import { Download, Smartphone, WifiOff, X } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'customer' | 'admin';
  label?: string;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  variant = 'customer',
  label = 'Install App',
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const buttonClass =
    variant === 'admin'
      ? 'inline-flex items-center gap-2 px-3.5 py-2 min-h-[40px] text-xs font-medium text-[#121215] bg-[#E8D5AE] hover:bg-[#D4AF37] transition-colors rounded-md whitespace-nowrap shrink-0'
      : 'inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] text-xs font-medium text-[#121215] bg-white border border-[#D8CEC6] hover:border-[#BE185D] hover:text-[#BE185D] transition-colors rounded-md whitespace-nowrap shrink-0';

  if (isInstallable) {
    return (
      <button type="button" onClick={install} className={buttonClass}>
        <Download className="w-3.5 h-3.5" />
        <span>{label}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={buttonClass}
        >
          <Smartphone className="w-3.5 h-3.5" />
          <span>Install on iOS</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
            <div className="w-full max-w-sm bg-white border border-[#E7DFD8] p-6 shadow-2xl text-[#121215]">
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-serif text-xl font-semibold">Install on iPhone / iPad</h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Close iOS install instructions"
                  className="min-w-[40px] min-h-[40px] flex items-center justify-center text-[#574F4B] hover:text-[#121215]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <ol className="mt-3 space-y-2 text-xs text-[#574F4B] leading-relaxed list-decimal list-inside">
                <li>
                  Tap the <strong className="text-[#121215]">Share</strong> icon in the Safari toolbar.
                </li>
                <li>
                  Scroll down and tap <strong className="text-[#121215]">Add to Home Screen</strong>.
                </li>
                <li>
                  Tap <strong className="text-[#121215]">Add</strong> to launch full-screen anytime.
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 w-full py-2.5 text-xs font-medium text-white bg-[#121215] hover:bg-[#BE185D] transition-colors rounded-md"
              >
                Got It
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 lg:bottom-5 left-4 z-50 flex items-center gap-2 rounded-md bg-[#121215] border border-[#D4AF37]/70 px-3.5 py-2 text-xs font-medium text-[#FAF8F6] shadow-lg"
    >
      <WifiOff className="w-3.5 h-3.5 text-[#E8D5AE] shrink-0" />
      <span>Offline Mode — Showing cached Queens Makeover data</span>
    </div>
  );
};
