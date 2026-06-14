import { useEffect, useRef } from 'react';
import { useUser } from '@/hooks/use-auth';

interface UseTrackViewOptions {
  contentId: string;
  enabled?: boolean;
  threshold?: number;
  delay?: number;
}

export const useTrackView = ({
  contentId,
  enabled = true,
  threshold = 0.5,
  delay = 2000, // 2 seconds
}: UseTrackViewOptions) => {
  const { isSignedIn } = useUser();
  const hasTracked = useRef(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const elementRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!enabled || !contentId || hasTracked.current) {
      return;
    }

    const trackView = async () => {
      if (hasTracked.current) return;

      try {
        console.log('👁️ [useTrackView] Tracking view for:', contentId);

        const response = await fetch('/api/circles/interactions/view', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ contentId, type: 'view' }),
        });

        const data = await response.json();

        if (data.tracked) {
          hasTracked.current = true;
          console.log('✅ [useTrackView] View tracked');
        } else {
          console.log('⏭️ [useTrackView] View not tracked:', data.reason);
        }
      } catch (error) {
        console.error('💥 [useTrackView] Error:', error);
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !hasTracked.current) {
            console.log(
              '👀 [useTrackView] Element in view, scheduling track...'
            );

            if (timeoutRef.current) {
              clearTimeout(timeoutRef.current);
            }

            timeoutRef.current = setTimeout(() => {
              trackView();
            }, delay);
          } else if (!entry.isIntersecting && timeoutRef.current) {
            console.log('👋 [useTrackView] Element left view, canceling track');
            clearTimeout(timeoutRef.current);
          }
        });
      },
      { threshold }
    );

    const element = elementRef.current;
    if (element) {
      observer.observe(element);
    }

    return () => {
      observer.disconnect();
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [contentId, enabled, threshold, delay, isSignedIn]);

  return elementRef;
};
