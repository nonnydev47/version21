// lib/earnings-utils.ts
import {
  addDays,
  startOfWeek,
  startOfMonth,
  endOfWeek,
  endOfMonth,
  isWithinInterval,
  format,
} from 'date-fns';

export interface EarningsData {
  upsells: {
    total: number;
    converted: number;
    totalRevenue: number;
    averagePrice: number;
    conversionRate: number;
    recentUpsells: Array<{
      id: string;
      originalPrice: number;
      upsellPrice: number;
      profit: number;
      createdAt: Date;
      content: {
        title: string;
        user: {
          username: string | null;
        };
      };
    }>;
  };
  resells: {
    total: number;
    totalCommission: number;
    averageCommission: number;
    recentResells: Array<{
      id: string;
      originalPrice: number;
      resellPrice: number | null;
      commission: number;
      createdAt: Date;
      content: {
        title: string;
        user: {
          username: string | null;
        };
      };
    }>;
  };
  transactions: {
    totalSales: number;
    totalPurchases: number;
    salesRevenue: number;
    purchaseAmount: number;
    recentSales: Array<{
      id: string;
      createdAt: Date;
      product: {
        name: string;
        category: string;
      };
      buyer: {
        username: string | null;
      };
    }>;
    recentPurchases: Array<{
      id: string;
      createdAt: Date;
      product: {
        name: string;
        category: string;
      };
      seller: {
        username: string | null;
      };
    }>;
  };
  affiliates: {
    totalReferrals: number;
    activeReferrals: number;
    referralRevenue: number;
    recentReferrals: Array<{
      id: string;
      username: string | null;
      email: string;
      createdAt: Date;
      isActive: boolean;
    }>;
  };
}

export interface ChartDataPoint {
  date: string;
  value: number;
  label?: string;
}

export type DateRange = 'week' | 'month' | 'quarter' | 'year';

// Currency formatting utility
export const formatCurrency = (amount: number, currency: string = 'NGN') => {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
};

// Percentage formatting utility
export const formatPercentage = (value: number, decimals: number = 1) => {
  return `${value.toFixed(decimals)}%`;
};

// Date range filtering utility
export const filterByDateRange = <T extends { createdAt: Date }>(
  data: T[],
  range: DateRange
): T[] => {
  const now = new Date();
  let startDate: Date;
  let endDate: Date;

  switch (range) {
    case 'week':
      startDate = startOfWeek(now, { weekStartsOn: 1 }); // Monday start
      endDate = endOfWeek(now, { weekStartsOn: 1 });
      break;
    case 'month':
      startDate = startOfMonth(now);
      endDate = endOfMonth(now);
      break;
    case 'quarter':
      const currentMonth = now.getMonth();
      const quarterStartMonth = Math.floor(currentMonth / 3) * 3;
      startDate = new Date(now.getFullYear(), quarterStartMonth, 1);
      endDate = new Date(now.getFullYear(), quarterStartMonth + 3, 0);
      break;
    case 'year':
      startDate = new Date(now.getFullYear(), 0, 1);
      endDate = new Date(now.getFullYear(), 11, 31);
      break;
    default:
      return data;
  }

  return data.filter((item) =>
    isWithinInterval(new Date(item.createdAt), {
      start: startDate,
      end: endDate,
    })
  );
};

// Generate chart data for different time periods
export const generateChartData = <
  T extends { createdAt: Date; amount?: number }
>(
  data: T[],
  range: DateRange,
  valueExtractor: (item: T) => number = (item) => item.amount || 0
): ChartDataPoint[] => {
  const now = new Date();
  const points: ChartDataPoint[] = [];

  switch (range) {
    case 'week':
      // Last 7 days
      for (let i = 6; i >= 0; i--) {
        const date = addDays(now, -i);
        const dayData = data.filter(
          (item) =>
            format(new Date(item.createdAt), 'yyyy-MM-dd') ===
            format(date, 'yyyy-MM-dd')
        );
        const value = dayData.reduce(
          (sum, item) => sum + valueExtractor(item),
          0
        );

        points.push({
          date: format(date, 'EEE'), // Mon, Tue, etc.
          value,
          label: format(date, 'MMM dd'),
        });
      }
      break;

    case 'month':
      // Last 30 days, grouped by week
      for (let i = 3; i >= 0; i--) {
        const weekStart = addDays(
          startOfWeek(now, { weekStartsOn: 1 }),
          -i * 7
        );
        const weekEnd = addDays(weekStart, 6);

        const weekData = data.filter((item) =>
          isWithinInterval(new Date(item.createdAt), {
            start: weekStart,
            end: weekEnd,
          })
        );
        const value = weekData.reduce(
          (sum, item) => sum + valueExtractor(item),
          0
        );

        points.push({
          date: `Week ${4 - i}`,
          value,
          label: `${format(weekStart, 'MMM dd')} - ${format(
            weekEnd,
            'MMM dd'
          )}`,
        });
      }
      break;

    case 'quarter':
      // Last 3 months
      for (let i = 2; i >= 0; i--) {
        const monthDate = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const monthStart = startOfMonth(monthDate);
        const monthEnd = endOfMonth(monthDate);

        const monthData = data.filter((item) =>
          isWithinInterval(new Date(item.createdAt), {
            start: monthStart,
            end: monthEnd,
          })
        );
        const value = monthData.reduce(
          (sum, item) => sum + valueExtractor(item),
          0
        );

        points.push({
          date: format(monthDate, 'MMM'),
          value,
          label: format(monthDate, 'MMMM yyyy'),
        });
      }
      break;

    case 'year':
      // Last 12 months
      for (let i = 11; i >= 0; i--) {
        const monthDate = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const monthStart = startOfMonth(monthDate);
        const monthEnd = endOfMonth(monthDate);

        const monthData = data.filter((item) =>
          isWithinInterval(new Date(item.createdAt), {
            start: monthStart,
            end: monthEnd,
          })
        );
        const value = monthData.reduce(
          (sum, item) => sum + valueExtractor(item),
          0
        );

        points.push({
          date: format(monthDate, 'MMM'),
          value,
          label: format(monthDate, 'MMMM yyyy'),
        });
      }
      break;
  }

  return points;
};

// Calculate growth percentage
export const calculateGrowth = (current: number, previous: number): number => {
  if (previous === 0) return current > 0 ? 100 : 0;
  return ((current - previous) / previous) * 100;
};

// Get trend direction and value
export const getTrend = (current: number, previous: number) => {
  const growth = calculateGrowth(current, previous);
  return {
    direction: growth > 0 ? 'up' : growth < 0 ? 'down' : 'neutral',
    value: Math.abs(growth),
    formatted: formatPercentage(Math.abs(growth)),
  };
};

// Analytics calculations
export const calculateAnalytics = (earningsData: EarningsData) => {
  const totalRevenue =
    earningsData.upsells.totalRevenue +
    earningsData.resells.totalCommission +
    earningsData.affiliates.referralRevenue;

  const totalTransactions =
    earningsData.upsells.total +
    earningsData.resells.total +
    earningsData.transactions.totalSales +
    earningsData.transactions.totalPurchases;

  const averageTransactionValue =
    totalTransactions > 0 ? totalRevenue / totalTransactions : 0;

  return {
    totalRevenue,
    totalTransactions,
    averageTransactionValue,
    topPerformer: getTopPerformer(earningsData),
    monthlyGrowth: calculateMonthlyGrowth(earningsData),
    conversionMetrics: calculateConversionMetrics(earningsData),
  };
};

// Get top performing category
const getTopPerformer = (earningsData: EarningsData) => {
  const categories = [
    { name: 'Upsells', value: earningsData.upsells.totalRevenue },
    { name: 'Resells', value: earningsData.resells.totalCommission },
    { name: 'Affiliates', value: earningsData.affiliates.referralRevenue },
  ];

  return categories.reduce((prev, current) =>
    current.value > prev.value ? current : prev
  );
};

// Calculate monthly growth (mock implementation)
const calculateMonthlyGrowth = (earningsData: EarningsData) => {
  // In real implementation, you'd compare current month vs previous month
  // This is a simplified version
  const currentTotal =
    earningsData.upsells.totalRevenue +
    earningsData.resells.totalCommission +
    earningsData.affiliates.referralRevenue;

  // Mock previous month data (you'd get this from database)
  const previousMonthTotal = currentTotal * 0.85; // Assuming 15% growth

  return getTrend(currentTotal, previousMonthTotal);
};

// Calculate conversion metrics
const calculateConversionMetrics = (earningsData: EarningsData) => {
  return {
    upsellConversionRate: earningsData.upsells.conversionRate,
    resellEfficiency:
      earningsData.resells.total > 0
        ? earningsData.resells.totalCommission / earningsData.resells.total
        : 0,
    referralActiveRate:
      earningsData.affiliates.totalReferrals > 0
        ? (earningsData.affiliates.activeReferrals /
            earningsData.affiliates.totalReferrals) *
          100
        : 0,
  };
};

// Export utility functions for components
export const earningsUtils = {
  formatCurrency,
  formatPercentage,
  filterByDateRange,
  generateChartData,
  calculateGrowth,
  getTrend,
  calculateAnalytics,
};
