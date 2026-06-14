// ============================================
// 4. REACT HOOK: useTrackClick (Manual)
// ============================================
// hooks/use-track-click.ts

import { useCallback, useRef } from 'react';

export const useTrackClick = () => {
  const trackedClicks = useRef<Set<string>>(new Set());

  const trackClick = useCallback(async (contentId: string) => {
    // Prevent duplicate tracking in same session
    if (trackedClicks.current.has(contentId)) {
      console.log('⏭️ [useTrackClick] Already tracked in session');
      return;
    }

    try {
      console.log('🖱️ [useTrackClick] Tracking click for:', contentId);

      const response = await fetch('/api/circles/interactions/view', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contentId, type: 'click' }),
      });

      const data = await response.json();

      if (data.tracked) {
        trackedClicks.current.add(contentId);
        console.log('✅ [useTrackClick] Click tracked');
      }
    } catch (error) {
      console.error('💥 [useTrackClick] Error:', error);
    }
  }, []);

  return { trackClick };
};
