import { AlertTriangle, X, ExternalLink } from 'lucide-react';
import { useState, useEffect } from 'react';

const STORAGE_KEY = 'aqi-api-key-banner-dismissed';

interface ApiKeyBannerProps {
  onDismiss?: () => void;
}

const ApiKeyBanner = ({ onDismiss }: ApiKeyBannerProps) => {
  const [dismissed, setDismissed] = useState(() => {
    // Check localStorage on initial render
    return localStorage.getItem(STORAGE_KEY) === 'true';
  });

  const handleDismiss = () => {
    setDismissed(true);
    localStorage.setItem(STORAGE_KEY, 'true');
    onDismiss?.();
  };

  // Allow banner to reappear after 24 hours
  useEffect(() => {
    const dismissedAt = localStorage.getItem(`${STORAGE_KEY}-timestamp`);
    if (dismissedAt) {
      const hoursSinceDismissal = (Date.now() - parseInt(dismissedAt, 10)) / (1000 * 60 * 60);
      if (hoursSinceDismissal > 24) {
        localStorage.removeItem(STORAGE_KEY);
        localStorage.removeItem(`${STORAGE_KEY}-timestamp`);
        setDismissed(false);
      }
    }
  }, []);

  // Save timestamp when dismissing
  const handleDismissWithTimestamp = () => {
    setDismissed(true);
    localStorage.setItem(STORAGE_KEY, 'true');
    localStorage.setItem(`${STORAGE_KEY}-timestamp`, String(Date.now()));
    onDismiss?.();
  };

  if (dismissed) return null;

  return (
    <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-full max-w-2xl px-4 animate-[fadeInUp_0.3s_ease-out]">
      <div className="bg-warning/10 backdrop-blur-xl border border-warning/30 rounded-xl p-4 shadow-lg">
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-warning/20 flex items-center justify-center">
            <AlertTriangle className="w-5 h-5 text-warning" />
          </div>
          
          <div className="flex-1 min-w-0">
            <h4 className="text-sm font-semibold text-warning mb-1">
              Live AQI Data Unavailable
            </h4>
            <p className="text-xs text-warning/80 mb-2">
              The AQICN API key is missing or invalid. The dashboard is showing cached/demo data.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <a
                href="https://aqicn.org/data-platform/token/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-warning hover:text-warning/80 transition-colors"
              >
                <ExternalLink className="w-3 h-3" />
                Get free API token
              </a>
              <span className="text-warning/50">•</span>
              <span className="text-xs text-warning/60">
                Then update <code className="px-1.5 py-0.5 bg-warning/20 rounded text-warning">AQICN_API_KEY</code> in project secrets
              </span>
            </div>
          </div>

          <button
            onClick={handleDismissWithTimestamp}
            className="flex-shrink-0 p-1.5 rounded-lg hover:bg-warning/20 transition-colors"
            aria-label="Dismiss"
          >
            <X className="w-4 h-4 text-warning" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ApiKeyBanner;
