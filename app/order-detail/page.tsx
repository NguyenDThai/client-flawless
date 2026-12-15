"use client";

import Header from "@/components/Header";
import { useAuth } from "@/context/AuthContext";
import api from "@/lib/api";
import { toVND } from "@/lib/formatToVnd";
import { OrderStatus, OrderType } from "@/types/order.type";
import axios from "axios";
import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";

const STATUS_MAP: Record<OrderStatus, { label: string; className: string }> = {
  PENDING: {
    label: "Chờ xác nhận",
    className: "bg-yellow-100 text-yellow-700",
  },
  CONFIRMED: {
    label: "Đã xác nhận",
    className: "bg-blue-100 text-blue-700",
  },
  SHIPPING: {
    label: "Đang giao hàng",
    className: "bg-purple-100 text-purple-700",
  },
  COMPLETED: {
    label: "Hoàn thành",
    className: "bg-green-100 text-green-700",
  },
  CANCELLED: {
    label: "Đã hủy",
    className: "bg-red-100 text-red-700",
  },
};

const OrderDetailPage = () => {
  const { user, loading: authLoading } = useAuth();
  const [orders, setOrders] = useState<OrderType[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const res = await api.get<OrderType[]>("/orders/my-orders");
      console.log("🚀 ~ fetchOrders ~ res:", res);
      setOrders(res.data);
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 401) {
        setOrders([]);
      } else {
        toast.error("Không thể tải danh sách đơn hàng");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading && user) {
      fetchOrders();
    } else if (!authLoading && !user) {
      setLoading(false);
    }
  }, [user, authLoading]);

  const handleCancelOrder = async (orderId: number) => {
    try {
      await api.patch(`/orders/${orderId}/cancel`);
      toast.success("Đã hủy đơn hàng");
      fetchOrders();
    } catch (error) {
      if (axios.isAxiosError(error)) {
        toast.error(error.response?.data?.message || "Hủy đơn hàng thất bại");
      }
    }
  };

  return (
    <>
      <Header variant="light" />
      <div className="min-h-screen bg-[#e7f6ff] py-10 px-4">
        <div className="max-w-[1000px] mx-auto bg-white p-8 rounded-lg shadow-sm">
          <h1 className="text-2xl font-semibold uppercase mb-6 border-b pb-4">
            Đơn hàng của tôi
          </h1>

          {authLoading || loading ? (
            <p className="text-gray-500 py-8 text-center">
              Đang tải đơn hàng...
            </p>
          ) : !user ? (
            <div className="text-center py-10 space-y-4">
              <p className="text-gray-600">
                Vui lòng đăng nhập để xem lịch sử đơn hàng của bạn.
              </p>
              <Link
                href="/login"
                className="inline-block px-6 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700"
              >
                Đăng nhập ngay
              </Link>
            </div>
          ) : orders.length === 0 ? (
            <div className="text-center py-10 space-y-4">
              <p className="text-gray-600">Bạn chưa có đơn hàng nào.</p>
              <Link
                href="/shop"
                className="inline-block px-6 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700"
              >
                Tiếp tục mua sắm
              </Link>
            </div>
          ) : (
            <div className="space-y-6">
              {orders.map((order) => {
                const statusInfo = STATUS_MAP[order.status];
                return (
                  <div
                    key={order.id}
                    className="border border-gray-200 rounded-lg p-5 space-y-4"
                  >
                    {/* Header đơn hàng */}
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3">
                      <div>
                        <span className="font-bold text-lg">
                          Đơn hàng #{order.id}
                        </span>
                        <span className="text-sm text-gray-500 ml-3">
                          {new Date(order.createdAt).toLocaleString("vi-VN")}
                        </span>
                      </div>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${statusInfo.className}`}
                      >
                        {statusInfo.label}
                      </span>
                    </div>

                    {/* Thông tin người nhận */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-gray-700 bg-gray-50 p-3 rounded">
                      <p>
                        <strong>Người nhận:</strong> {order.receiverName} -{" "}
                        {order.receiverPhone}
                      </p>
                      <p>
                        <strong>Thanh toán:</strong> {order.paymentMethod}
                      </p>
                      <p className="md:col-span-2">
                        <strong>Địa chỉ:</strong> {order.shipppingAddress}
                      </p>
                      {order.note && (
                        <p className="md:col-span-2">
                          <strong>Ghi chú:</strong> {order.note}
                        </p>
                      )}
                    </div>

                    {/* Danh sách sản phẩm trong đơn */}
                    <div className="divide-y">
                      {order.items.map((item) => (
                        <div
                          key={item.id}
                          className="py-3 flex items-center justify-between gap-4"
                        >
                          <div className="flex items-center gap-3">
                            {item.product.image && (
                              <img
                                src={item.product.image}
                                alt={item.product.name}
                                className="w-14 h-14 object-cover rounded border"
                              />
                            )}
                            <div>
                              <p className="font-medium text-gray-800">
                                {item.product.name}
                              </p>
                              <p className="text-sm text-gray-500">
                                Số lượng: x{item.quantity}
                              </p>
                            </div>
                          </div>
                          <span className="font-medium">
                            {toVND(Number(item.price) * item.quantity)}đ
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* Tổng tiền & nút hủy */}
                    <div className="flex items-center justify-between border-t pt-3">
                      <div>
                        {order.status === "PENDING" && (
                          <button
                            type="button"
                            onClick={() => handleCancelOrder(order.id)}
                            className="px-4 py-2 text-sm border border-red-500 text-red-600 rounded hover:bg-red-50 cursor-pointer"
                          >
                            Hủy đơn hàng
                          </button>
                        )}
                      </div>
                      <div className="text-right">
                        <span className="text-gray-600 mr-2">Tổng tiền:</span>
                        <span className="text-lg font-bold text-blue-600">
                          {toVND(Number(order.totalAmount))}đ
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default OrderDetailPage;
