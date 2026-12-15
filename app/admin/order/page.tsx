"use client";

import api from "@/lib/api";
import { toVND } from "@/lib/formatToVnd";
import { OrderStatus, OrderType } from "@/types/order.type";
import axios from "axios";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";

const STATUS_OPTIONS: { value: OrderStatus; label: string; badge: string }[] = [
  {
    value: "PENDING",
    label: "Chờ xác nhận",
    badge: "bg-yellow-100 text-yellow-800",
  },
  {
    value: "CONFIRMED",
    label: "Đã xác nhận",
    badge: "bg-blue-100 text-blue-800",
  },
  {
    value: "SHIPPING",
    label: "Đang giao hàng",
    badge: "bg-purple-100 text-purple-800",
  },
  {
    value: "COMPLETED",
    label: "Hoàn thành",
    badge: "bg-green-100 text-green-800",
  },
  { value: "CANCELLED", label: "Đã hủy", badge: "bg-red-100 text-red-800" },
];

const OrderManagementPage = () => {
  const [orders, setOrders] = useState<OrderType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState<OrderStatus | "ALL">("ALL");
  const [selectedOrder, setSelectedOrder] = useState<OrderType | null>(null);

  const fetchAllOrders = async () => {
    try {
      setLoading(true);
      const res = await api.get<OrderType[]>("/orders");
      setOrders(res.data);
      setError(null);
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.status === 403) {
        setError("Bạn không có quyền xem trang này (chỉ dành cho Admin)");
      } else {
        setError("Không thể tải danh sách đơn hàng");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllOrders();
  }, []);

  const handleChangeStatus = async (
    orderId: number,
    newStatus: OrderStatus,
  ) => {
    try {
      await api.patch(`/orders/${orderId}/status`, { status: newStatus });
      toast.success(`Đã cập nhật đơn #${orderId}`);
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o)),
      );
    } catch (err) {
      if (axios.isAxiosError(err)) {
        toast.error(
          err.response?.data?.message || "Cập nhật trạng thái thất bại",
        );
      }
    }
  };

  const filteredOrders =
    filterStatus === "ALL"
      ? orders
      : orders.filter((o) => o.status === filterStatus);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
        <p className="text-red-600">{error}</p>
        <button
          onClick={fetchAllOrders}
          className="mt-2 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
        >
          Thử lại
        </button>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <h1 className="text-2xl font-bold">
          Quản lý đơn hàng ({filteredOrders.length})
        </h1>

        {/* Bộ lọc trạng thái */}
        <select
          value={filterStatus}
          onChange={(e) =>
            setFilterStatus(e.target.value as OrderStatus | "ALL")
          }
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white"
        >
          <option value="ALL">Tất cả trạng thái</option>
          {STATUS_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {filteredOrders.length === 0 ? (
        <div className="text-center py-8 bg-white rounded-lg shadow">
          <p className="text-gray-500">Không có đơn hàng nào</p>
        </div>
      ) : (
        <div className="overflow-x-auto bg-white rounded-lg shadow">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Mã đơn
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Tài khoản / Người nhận
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Sản phẩm
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Tổng tiền
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Thanh toán
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Trạng thái
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Ngày đặt
                </th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                  Chi tiết
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredOrders.map((order) => {
                const statusObj = STATUS_OPTIONS.find(
                  (s) => s.value === order.status,
                );
                return (
                  <tr key={order.id} className="hover:bg-gray-50">
                    <td className="px-4 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
                      #{order.id}
                    </td>

                    <td className="px-4 py-4 text-sm text-gray-900">
                      <p className="font-medium">{order.receiverName}</p>
                      <p className="text-xs text-gray-500">
                        {order.receiverPhone}
                      </p>
                      <p className="text-xs text-blue-600">
                        {order.user?.email}
                      </p>
                    </td>

                    <td className="px-4 py-4 text-sm text-gray-700">
                      {order.items.length} sản phẩm
                    </td>

                    <td className="px-4 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
                      {toVND(Number(order.totalAmount))}đ
                    </td>

                    <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-700">
                      {order.paymentMethod}
                    </td>

                    <td className="px-4 py-4 whitespace-nowrap text-sm">
                      <select
                        value={order.status}
                        onChange={(e) =>
                          handleChangeStatus(
                            order.id,
                            e.target.value as OrderStatus,
                          )
                        }
                        className={`px-2 py-1 rounded-full text-xs font-semibold border-0 cursor-pointer ${statusObj?.badge}`}
                      >
                        {STATUS_OPTIONS.map((opt) => (
                          <option
                            key={opt.value}
                            value={opt.value}
                            className="bg-white text-gray-800"
                          >
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </td>

                    <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(order.createdAt).toLocaleDateString("vi-VN")}
                    </td>

                    <td className="px-4 py-4 whitespace-nowrap text-right text-sm">
                      <button
                        onClick={() => setSelectedOrder(order)}
                        className="text-blue-600 hover:underline font-medium cursor-pointer"
                      >
                        Xem
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal xem chi tiết đơn hàng */}
      {selectedOrder && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-xl w-full p-6 space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b pb-3">
              <h2 className="text-lg font-bold">
                Chi tiết đơn hàng #{selectedOrder.id}
              </h2>
              <button
                onClick={() => setSelectedOrder(null)}
                className="text-gray-500 hover:text-gray-800 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="text-sm space-y-1 bg-gray-50 p-3 rounded">
              <p>
                <strong>Tài khoản:</strong> {selectedOrder.user?.name} (
                {selectedOrder.user?.email})
              </p>
              <p>
                <strong>Người nhận:</strong> {selectedOrder.receiverName} -{" "}
                {selectedOrder.receiverPhone}
              </p>
              <p>
                <strong>Địa chỉ:</strong> {selectedOrder.shipppingAddress}
              </p>
              {selectedOrder.note && (
                <p>
                  <strong>Ghi chú:</strong> {selectedOrder.note}
                </p>
              )}
            </div>

            <div className="divide-y">
              {selectedOrder.items.map((item) => (
                <div
                  key={item.id}
                  className="py-2 flex items-center justify-between text-sm"
                >
                  <div className="flex items-center gap-3">
                    {item.product.image && (
                      <img
                        src={item.product.image}
                        alt={item.product.name}
                        className="w-12 h-12 object-cover rounded border"
                      />
                    )}
                    <div>
                      <p className="font-medium">{item.product.name}</p>
                      <p className="text-gray-500">x{item.quantity}</p>
                    </div>
                  </div>
                  <span className="font-semibold">
                    {toVND(Number(item.price) * item.quantity)}đ
                  </span>
                </div>
              ))}
            </div>

            <div className="border-t pt-3 flex justify-between font-bold">
              <span>Tổng cộng</span>
              <span className="text-blue-600">
                {toVND(Number(selectedOrder.totalAmount))}đ
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrderManagementPage;
