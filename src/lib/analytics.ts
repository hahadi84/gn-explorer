import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

const FALLBACK_GA_MEASUREMENT_ID = 'G-FSL176GTD3';
const GA_MEASUREMENT_ID = (
  import.meta.env.VITE_GA_MEASUREMENT_ID ?? FALLBACK_GA_MEASUREMENT_ID
).trim();
const GA_SCRIPT_ID = 'google-analytics-gtag';

let initialized = false;

function isAnalyticsEnabled() {
  return Boolean(GA_MEASUREMENT_ID?.startsWith('G-'));
}

function ensureGoogleAnalytics() {
  if (!isAnalyticsEnabled() || typeof window === 'undefined') {
    return false;
  }

  window.dataLayer = window.dataLayer ?? [];
  window.gtag =
    window.gtag ??
    function gtag(...args: unknown[]) {
      window.dataLayer?.push(args);
    };

  const hasInstalledTag = Boolean(document.getElementById(GA_SCRIPT_ID));

  if (!hasInstalledTag) {
    const script = document.createElement('script');
    script.id = GA_SCRIPT_ID;
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`;
    document.head.appendChild(script);
  }

  if (!initialized) {
    if (!hasInstalledTag) {
      window.gtag('js', new Date());
      window.gtag('config', GA_MEASUREMENT_ID, {
        send_page_view: false,
      });
    }
    initialized = true;
  }

  return true;
}

export function trackPageView(path: string, title = document.title) {
  if (!ensureGoogleAnalytics() || !GA_MEASUREMENT_ID) {
    return;
  }

  window.gtag?.('event', 'page_view', {
    page_path: path,
    page_title: title,
    page_location: window.location.href,
  });
}

export function trackEvent(
  eventName: string,
  parameters: Record<string, string | number | boolean | undefined> = {},
) {
  if (!ensureGoogleAnalytics()) {
    return;
  }

  const sanitizedParameters = Object.fromEntries(
    Object.entries(parameters).filter(([, value]) => value !== undefined),
  );

  window.gtag?.('event', eventName, sanitizedParameters);
}

export function useGoogleAnalyticsPageViews() {
  const location = useLocation();

  useEffect(() => {
    trackPageView(`${location.pathname}${location.search}`);
  }, [location.pathname, location.search]);
}
