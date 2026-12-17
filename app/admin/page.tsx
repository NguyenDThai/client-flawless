"use client";

import { useAuth } from "@/context/AuthContext";
import api from "@/lib/api";
import { toVND } from "@/lib/formatToVnd";
import { AnalyticsResponse } from "@/types/analytics.type";
import { FeedBackType } from "@/types/feedback.type";
import { OrderStatus, OrderType } from "@/types/order.type";
import { ProductType } from "@/types/products.type";
import axios from "axios";
import {
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
} from "chart.js";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Line } from "react-chartjs-2";
import {
  FaBox,
  FaChartBar,
  FaClock,
  FaEnvelope,
  FaExclamationTriangle,
  FaShoppingCart,
} from "react-icons/fa";
import { BiSolidDiscount } from "react-icons/bi";
import { toast } from "react-toastify";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  Filler,
);

const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; badge: string }
> = {
  PENDING: { label: "Chờ xác nhận", badge: "bg-yellow-100 text-yellow-800" },
  CONFIRMED: { label: "Đã xác nhận", badge: "bg-blue-100 text-blue-800" },
  SHIPPING: { label: "Đang giao", badge: "bg-purple-100 text-purple-800" },
  COMPLETED: { label: "Hoàn thành", badge: "bg-green-100 text-green-800" },
  CANCELLED: { label: "Đã hủy", badge: "bg-red-100 text-red-800" },
};

const isSameDay = (dateStr: string, target: Date) => {
  const d = new Date(dateStr);
  return (
    d.getFullYear() === target.getFullYear() &&
    d.getMonth() === target.getMonth() &&
    d.getDate() === target.getDate()
  );
};

const AdminPage = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState<OrderType[]>([]);
  const [products, setProducts] = useState<ProductType[]>([]);
  const [feedbacks, setFeedbacks] = useState<FeedBackType[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [confirmingId, setConfirmingId] = useState<number | null>(null);

  const fetchDashboard = async (signal?: AbortSignal) => {
    try {
      setLoading(true);
      const [ordersRes, productsRes, feedbackRes, analyticsRes] =
        await Promise.all([
          api.get<OrderType[]>("/orders", { signal }),
          api.get<ProductType[]>("/product", { signal }),
          api.get<FeedBackType[]>("/feedback", { signal }),
          api.get<AnalyticsResponse>("/analytics?range=7d", { signal }),
        ]);

      setOrders(ordersRes.data);
      setProducts(productsRes.data);
      setFeedbacks(feedbackRes.data);
      setAnalytics(analyticsRes.data);
      setError(null);
    } catch (err) {
      if (axios.isCancel(err)) return;
      setError("Không thể tải dữ liệu bảng điều khiển");
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    const controller = new AbortController();
    fetchDashboard(controller.signal);
    return () => controller.abort();
  }, []);

  const handleQuickConfirm = async (orderId: number) => {
    try {
      setConfirmingId(orderId);
      await api.patch(`/orders/${orderId}/status`, { status: "CONFIRMED" });
      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId ? { ...o, status: "CONFIRMED" } : o,
        ),
      );
      toast.success(`Đã xác nhận đơn #${orderId}`);
    } catch (err) {
      if (axios.isAxiosError(err)) {
        toast.error(err.response?.data?.message || "Xác nhận đơn thất bại");
      }
    } finally {
      setConfirmingId(null);
    }
  };

  const {
    pendingOrdersCount,
    todayRevenue,
    todayOrdersCount,
    lowStockProducts,
    unreadFeedbacks,
    recentOrders,
  } = useMemo(() => {
    const today = new Date();
    const pendingCount = orders.filter((o) => o.status === "PENDING").length;

    const todayOrders = orders.filter((o) => isSameDay(o.createdAt, today));
    const revenueToday = todayOrders
      .filter((o) => o.status !== "CANCELLED")
      .reduce((sum, o) => sum + Number(o.totalAmount), 0);

    const lowStock = [...products]
      .filter((p) => p.stock <= 5)
      .sort((a, b) => a.stock - b.stock);

    const unread = feedbacks.filter((f) => !f.isRead);

    return {
      pendingOrdersCount: pendingCount,
      todayRevenue: revenueToday,
      todayOrdersCount: todayOrders.length,
      lowStockProducts: lowStock,
      unreadFeedbacks: unread,
      recentOrders: orders.slice(0, 5),
    };
  }, [orders, products, feedbacks]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
        <p className="text-red-600">{error}</p>
        <button
          onClick={() => fetchDashboard()}
          className="mt-2 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 cursor-pointer"
        >
          Thử lại
        </button>
      </div>
    );
  }

  const miniChartData = {
    labels: analytics?.revenueSeries.map((item) => item.label) ?? [],
    datasets: [
      {
        label: "Doanh thu (VNĐ)",
        data: analytics?.revenueSeries.map((item) => item.revenue) ?? [],
        borderColor: "rgb(37, 99, 235)",
        backgroundColor: "rgba(37, 99, 235, 0.12)",
        fill: true,
        tension: 0.35,
      },
    ],
  };

  return (
    <div className="container mx-auto space-y-6">
      {/* 1. Banner chào mừng & Lối tắt nhanh */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Xin chào, {user?.name || user?.email || "Admin"}
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Hôm nay:{" "}
            {new Date().toLocaleDateString("vi-VN", {
              weekday: "long",
              day: "2-digit",
              month: "2-digit",
              year: "numeric",
            })}
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/admin/order"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors"
          >
            <FaShoppingCart />
            <span>Duyệt đơn hàng</span>
          </Link>
          <Link
            href="/admin/product"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-gray-100 text-gray-700 text-sm font-medium hover:bg-gray-200 transition-colors"
          >
            <FaBox />
            <span>Quản lý sản phẩm</span>
          </Link>
          <Link
            href="/admin/discount"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-gray-100 text-gray-700 text-sm font-medium hover:bg-gray-200 transition-colors"
          >
            <BiSolidDiscount />
            <span>Mã giảm giá</span>
          </Link>
          <Link
            href="/admin/analytic"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-gray-100 text-gray-700 text-sm font-medium hover:bg-gray-200 transition-colors"
          >
            <FaChartBar />
            <span>Thống kê chi tiết</span>
          </Link>
        </div>
      </div>

      {/* 2. 4 Thẻ chỉ số ưu tiên xử lý hôm nay */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Link
          href="/admin/order"
          className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 hover:border-yellow-300 transition-colors"
        >
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Đơn chờ xác nhận</p>
            <FaClock className="text-yellow-500" size={18} />
          </div>
          <p className="text-2xl font-bold text-gray-800 mt-2">
            {pendingOrdersCount}
          </p>
          <p className="text-xs text-yellow-600 mt-1">
            {pendingOrdersCount > 0 ? "Cần duyệt ngay →" : "Đã xử lý hết"}
          </p>
        </Link>

        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Doanh thu hôm nay</p>
            <FaChartBar className="text-blue-600" size={18} />
          </div>
          <p className="text-2xl font-bold text-blue-600 mt-2">
            {toVND(todayRevenue)}đ
          </p>
          <p className="text-xs text-gray-500 mt-1">
            {todayOrdersCount} đơn phát sinh trong ngày
          </p>
        </div>

        <Link
          href="/admin/product"
          className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 hover:border-red-300 transition-colors"
        >
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Sắp hết / Hết hàng</p>
            <FaExclamationTriangle className="text-red-500" size={18} />
          </div>
          <p className="text-2xl font-bold text-gray-800 mt-2">
            {lowStockProducts.length}
          </p>
          <p className="text-xs text-red-600 mt-1">
            Sản phẩm có tồn kho ≤ 5
          </p>
        </Link>

        <Link
          href="/admin/feedback"
          className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 hover:border-purple-300 transition-colors"
        >
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Phản hồi chưa đọc</p>
            <FaEnvelope className="text-purple-600" size={18} />
          </div>
          <p className="text-2xl font-bold text-gray-800 mt-2">
            {unreadFeedbacks.length}
          </p>
          <p className="text-xs text-purple-600 mt-1">
            Xem hộp thư góp ý →
          </p>
        </Link>
      </div>

      {/* 3. Hai cột việc cần xử lý ngay */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Cột trái: 5 đơn hàng mới nhất */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-100 p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-800">
              Đơn hàng mới nhất
            </h2>
            <Link
              href="/admin/order"
              className="text-sm text-blue-600 hover:underline font-medium"
            >
              Xem tất cả →
            </Link>
          </div>

          {recentOrders.length === 0 ? (
            <p className="text-sm text-gray-500 py-6 text-center">
              Chưa có đơn hàng nào
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200 text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-3 py-2.5 text-left text-xs font-medium text-gray-500 uppercase">
                      Mã đơn
                    </th>
                    <th className="px-3 py-2.5 text-left text-xs font-medium text-gray-500 uppercase">
                      Khách hàng
                    </th>
                    <th className="px-3 py-2.5 text-left text-xs font-medium text-gray-500 uppercase">
                      Tổng tiền
                    </th>
                    <th className="px-3 py-2.5 text-left text-xs font-medium text-gray-500 uppercase">
                      Trạng thái
                    </th>
                    <th className="px-3 py-2.5 text-right text-xs font-medium text-gray-500 uppercase">
                      Thao tác
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {recentOrders.map((order) => {
                    const statusMeta = ORDER_STATUS_META[order.status];
                    return (
                      <tr key={order.id} className="hover:bg-gray-50">
                        <td className="px-3 py-3 font-semibold text-gray-800">
                          #{order.id}
                        </td>
                        <td className="px-3 py-3">
                          <p className="font-medium text-gray-800">
                            {order.receiverName}
                          </p>
                          <p className="text-xs text-gray-500">
                            {order.paymentMethod} •{" "}
                            {new Date(order.createdAt).toLocaleDateString(
                              "vi-VN",
                            )}
                          </p>
                        </td>
                        <td className="px-3 py-3 font-semibold text-gray-800">
                          {toVND(Number(order.totalAmount))}đ
                        </td>
                        <td className="px-3 py-3">
                          <span
                            className={`px-2.5 py-1 rounded-full text-xs font-semibold ${statusMeta.badge}`}
                          >
                            {statusMeta.label}
                          </span>
                        </td>
                        <td className="px-3 py-3 text-right">
                          {order.status === "PENDING" ? (
                            <button
                              type="button"
                              disabled={confirmingId === order.id}
                              onClick={() => handleQuickConfirm(order.id)}
                              className="px-3 py-1 bg-blue-600 text-white text-xs rounded hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
                            >
                              {confirmingId === order.id
                                ? "Đang duyệt..."
                                : "Xác nhận"}
                            </button>
                          ) : (
                            <Link
                              href="/admin/order"
                              className="text-xs text-gray-500 hover:text-blue-600"
                            >
                              Chi tiết
                            </Link>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Cột phải: Cảnh báo tồn kho & Phản hồi chưa đọc */}
        <div className="space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-semibold text-gray-800">
                Cảnh báo tồn kho thấp
              </h2>
              <Link
                href="/admin/product"
                className="text-xs text-blue-600 hover:underline"
              >
                Kho hàng →
              </Link>
            </div>

            {lowStockProducts.length === 0 ? (
              <p className="text-sm text-gray-500 py-3">
                Tất cả sản phẩm đều đủ hàng
              </p>
            ) : (
              <ul className="divide-y divide-gray-100">
                {lowStockProducts.slice(0, 5).map((product) => (
                  <li
                    key={product.id}
                    className="py-2.5 flex items-center justify-between gap-2 text-sm"
                  >
                    <span className="text-gray-700 truncate">
                      {product.name}
                    </span>
                    <span
                      className={`shrink-0 px-2 py-0.5 rounded-full text-xs font-semibold ${
                        product.stock === 0
                          ? "bg-red-100 text-red-700"
                          : "bg-yellow-100 text-yellow-700"
                      }`}
                    >
                      {product.stock === 0
                        ? "Hết hàng"
                        : `Còn ${product.stock}`}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-semibold text-gray-800">
                Phản hồi chưa đọc
              </h2>
              <Link
                href="/admin/feedback"
                className="text-xs text-blue-600 hover:underline"
              >
                Xem hết →
              </Link>
            </div>

            {unreadFeedbacks.length === 0 ? (
              <p className="text-sm text-gray-500 py-3">
                Không có phản hồi mới
              </p>
            ) : (
              <ul className="divide-y divide-gray-100">
                {unreadFeedbacks.slice(0, 4).map((fb) => (
                  <li key={fb.id} className="py-2.5 text-sm">
                    <p className="font-medium text-gray-800 truncate">
                      {fb.name}{" "}
                      <span className="text-xs font-normal text-gray-400">
                        ({fb.email})
                      </span>
                    </p>
                    <p className="text-xs text-gray-600 line-clamp-1 mt-0.5">
                      {fb.comment}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>

      {/* 4. Biểu đồ doanh thu 7 ngày gần nhất */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-800">
            Doanh thu 7 ngày gần nhất
          </h2>
          <Link
            href="/admin/analytic"
            className="text-sm text-blue-600 hover:underline font-medium"
          >
            Xem báo cáo đầy đủ →
          </Link>
        </div>

        <div className="h-64">
          <Line
            data={miniChartData}
            options={{
              responsive: true,
              maintainAspectRatio: false,
              plugins: {
                legend: { display: false },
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
      </div>
    </div>
  );
};

export default AdminPage;
