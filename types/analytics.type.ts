export type AnalyticsRange = "7d" | "30d" | "12m";

export type AnalyticsResponse = {
  summary: {
    totalRevenue: number;
    totalOrders: number;
    totalUsers: number;
    totalProducts: number;
  };
  revenueSeries: {
    label: string;
    revenue: number;
  }[];

  orderStatusStats: {
    status: "PENDING" | "CONFIRMED" | "SHIPPING" | "COMPLETED" | "CANCELLED";
    count: number;
  }[];
  topProducts: {
    productId: number;
    name: string;
    soldQuantity: number;
  }[];
};
