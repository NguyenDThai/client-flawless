"use client";

import api from "@/lib/api";
import { toVND } from "@/lib/formatToVnd";
import { AnalyticsRange, AnalyticsResponse } from "@/types/analytics.type";
import axios from "axios";
import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Title,
  Tooltip,
} from "chart.js";
import { useEffect, useState } from "react";
import { Bar, Doughnut, Line } from "react-chartjs-2";

// Bắt buộc đăng ký các thành phần của Chart.js
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
);

const STATUS_LABEL: Record<string, string> = {
  PENDING: "Chờ xác nhận",
  CONFIRMED: "Đã xác nhận",
  SHIPPING: "Đang giao",
  COMPLETED: "Hoàn thành",
  CANCELLED: "Đã hủy",
};

const AnalyticManagementPage = () => {
  const [range, setRange] = useState<AnalyticsRange>("7d");
  const [data, setData] = useState<AnalyticsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAnalytics = async (selectedRange: AnalyticsRange) => {
    try {
      setLoading(true);
      const res = await api.get<AnalyticsResponse>(
        `/analytics?range=${selectedRange}`,
      );
      setData(res.data);
      setError(null);
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.status === 403) {
        setError("Bạn không có quyền truy cập trang thống kê");
      } else {
        setError("Không thể tải dữ liệu thống kê");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics(range);
  }, [range]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
        <p className="text-red-600">{error ?? "Không có dữ liệu"}</p>
        <button
          onClick={() => fetchAnalytics(range)}
          className="mt-2 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 cursor-pointer"
        >
          Thử lại
        </button>
      </div>
    );
  }

  // 1. Data cho Line Chart (Doanh thu)
  const revenueChartData = {
    labels: data.revenueSeries.map((item) => item.label),
    datasets: [
      {
        label: "Doanh thu (VNĐ)",
        data: data.revenueSeries.map((item) => item.revenue),
        borderColor: "rgb(37, 99, 235)",
        backgroundColor: "rgba(37, 99, 235, 0.15)",
        fill: true,
        tension: 0.3,
      },
    ],
  };

  // 2. Data cho Doughnut Chart (Trạng thái đơn hàng)
  const statusChartData = {
    labels: data.orderStatusStats.map(
      (item) => STATUS_LABEL[item.status] ?? item.status,
    ),
    datasets: [
      {
        label: "Số đơn",
        data: data.orderStatusStats.map((item) => item.count),
        backgroundColor: [
          "#facc15", // PENDING
          "#3b82f6", // CONFIRMED
          "#a855f7", // SHIPPING
          "#22c55e", // COMPLETED
          "#ef4444", // CANCELLED
        ],
        borderWidth: 1,
      },
    ],
  };

  // 3. Data cho Bar Chart (Top sản phẩm bán chạy)
  const topProductChartData = {
    labels: data.topProducts.map((p) => p.name),
    datasets: [
      {
        label: "Số lượng đã bán",
        data: data.topProducts.map((p) => p.soldQuantity),
        backgroundColor: "rgba(16, 185, 129, 0.75)",
        borderRadius: 6,
      },
    ],
  };

  return (
    <div className="container mx-auto p-4 space-y-6">
      {/* Header + bộ lọc thời gian */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">Thống kê doanh thu & đơn hàng</h1>

        <select
          value={range}
          onChange={(e) => setRange(e.target.value as AnalyticsRange)}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white"
        >
          <option value="7d">7 ngày gần nhất</option>
          <option value="30d">30 ngày gần nhất</option>
          <option value="12m">12 tháng gần nhất</option>
        </select>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl shadow border border-gray-100">
          <p className="text-sm text-gray-500">Tổng doanh thu</p>
          <p className="text-2xl font-bold text-blue-600 mt-1">
            {toVND(data.summary.totalRevenue)}đ
          </p>
        </div>

        <div className="bg-white p-5 rounded-xl shadow border border-gray-100">
          <p className="text-sm text-gray-500">Tổng đơn hàng</p>
          <p className="text-2xl font-bold text-gray-800 mt-1">
            {data.summary.totalOrders}
          </p>
        </div>

        <div className="bg-white p-5 rounded-xl shadow border border-gray-100">
          <p className="text-sm text-gray-500">Khách hàng</p>
          <p className="text-2xl font-bold text-gray-800 mt-1">
            {data.summary.totalUsers}
          </p>
        </div>

        <div className="bg-white p-5 rounded-xl shadow border border-gray-100">
          <p className="text-sm text-gray-500">Sản phẩm</p>
          <p className="text-2xl font-bold text-gray-800 mt-1">
            {data.summary.totalProducts}
          </p>
        </div>
      </div>

      {/* Hàng biểu đồ 1: Doanh thu (2 cột) + Trạng thái đơn (1 cột) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-5 rounded-xl shadow border border-gray-100">
          <h2 className="text-lg font-semibold mb-4">Biểu đồ doanh thu</h2>
          <Line
            data={revenueChartData}
            options={{
              responsive: true,
              plugins: {
                legend: { position: "top" },
              },
              scales: {
                y: {
                  beginAtZero: true,
                  ticks: {
                    callback: (value) => `${toVND(Number(value))}đ`,
                  },
                },
              },
            }}
          />
        </div>

        <div className="bg-white p-5 rounded-xl shadow border border-gray-100">
          <h2 className="text-lg font-semibold mb-4">Trạng thái đơn hàng</h2>
          {data.orderStatusStats.length === 0 ? (
            <p className="text-gray-500 text-sm">Chưa có dữ liệu đơn hàng</p>
          ) : (
            <Doughnut
              data={statusChartData}
              options={{
                responsive: true,
                plugins: {
                  legend: { position: "bottom" },
                },
              }}
            />
          )}
        </div>
      </div>

      {/* Hàng biểu đồ 2: Top sản phẩm bán chạy */}
      <div className="bg-white p-5 rounded-xl shadow border border-gray-100">
        <h2 className="text-lg font-semibold mb-4">Top 5 sản phẩm bán chạy</h2>
        {data.topProducts.length === 0 ? (
          <p className="text-gray-500 text-sm">Chưa có sản phẩm nào được bán</p>
        ) : (
          <Bar
            data={topProductChartData}
            options={{
              responsive: true,
              plugins: {
                legend: { display: false },
              },
              scales: {
                y: {
                  beginAtZero: true,
                  ticks: { stepSize: 1 },
                },
              },
            }}
          />
        )}
      </div>
    </div>
  );
};

export default AnalyticManagementPage;
