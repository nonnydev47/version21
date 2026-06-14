// hooks/use-content-stats.ts

import { useContentStatsContext } from "@/contexts/ContentStatsContext";

export const useContentStats = (contentId: string, enabled = true) => {
  const { statsMap, isLoading, error, mutate } = useContentStatsContext();

  const stats = statsMap[contentId] || { views: 0, clicks: 0, uniqueViewers: 0 };

  return {
    stats,
    isLoading,
    error,
    mutate,
  };
};