import React, { useState } from 'react';
import { CheckCircle2, Download, Share, Smartphone, WifiOff } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWA';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      role="status"
      data-testid="offline-indicator"
      className="fixed bottom-[76px] md:bottom-4 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-24px)] max-w-md bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 border border-slate-700 dark:border-slate-300 rounded-xl px-4 py-2.5 shadow-lg flex items-center justify-center gap-2 text-xs font-medium print:hidden"
    >
      <WifiOff className="w-4 h-4 shrink-0" />
      <span>Offline Mode — Notes, Syllabus, Labs &amp; Progress remain saved locally</span>
    </div>
  );
};

export const PWAInstallButton: React.FC = () => {
  const { canPromptInstall, isInstalled, isIOS, promptInstall } = usePWAInstall();
  const [showInstructions, setShowInstructions] = useState(false);

  if (isInstalled) {
    return (
      <div className="flex items-center gap-2 text-xs font-medium text-emerald-700 dark:text-emerald-400">
        <CheckCircle2 className="w-4 h-4 shrink-0" />
        <span>Installed on device in standalone app mode</span>
      </div>
    );
  }

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center gap-2">
        {canPromptInstall ? (
          <button
            type="button"
            onClick={() => void promptInstall()}
            className="min-h-[42px] inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-medium"
          >
            <Download className="w-4 h-4" />
            Install Android / Home Screen App
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setShowInstructions((v) => !v)}
            className="min-h-[42px] inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 text-xs font-medium"
          >
            {isIOS ? <Share className="w-4 h-4" /> : <Smartphone className="w-4 h-4" />}
            How to Install on Phone (PWA)
          </button>
        )}
      </div>

      {showInstructions && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
          {isIOS ? (
            <p>
              In Safari on iPhone/iPad, tap the <strong>Share</strong> icon and choose{' '}
              <strong>Add to Home Screen</strong> to launch M Study Tracker full-screen offline.
            </p>
          ) : (
            <p>
              In Chrome on Android, open the browser menu (⋮) and choose{' '}
              <strong>Add to Home screen / Install app</strong>. The offline Service Worker and manifest icons are configured.
            </p>
          )}
        </div>
      )}
    </div>
  );
};
