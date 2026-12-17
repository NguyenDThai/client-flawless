"use client";

import Header from "@/components/Header";
import api from "@/lib/api";
import axios from "axios";
import Link from "next/link";
import { useEffect, useState } from "react";

type UserProfile = {
  id: number;
  name: string;
  email: string;
  role: "USER" | "ADMIN";
  _count?: {
    orders: number;
  };
};

const UserPage = () => {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [unauthorized, setUnauthorized] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    const fetchProfile = async () => {
      try {
        setLoading(true);
        const res = await api.get<UserProfile>("/user/me", {
          signal: controller.signal,
          headers: { "Cache-Control": "no-cache" },
        });
        setProfile(res.data);
        setUnauthorized(false);
      } catch (error) {
        if (axios.isCancel(error)) return;
        if (axios.isAxiosError(error) && error.response?.status === 401) {
          setUnauthorized(true);
        }
        setProfile(null);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchProfile();

    return () => controller.abort();
  }, []);

  return (
    <>
      <Header variant="light" />
      <div className="min-h-screen bg-[#e7f6ff] py-12 px-4">
        <div className="max-w-2xl mx-auto bg-white rounded-xl shadow-sm p-8">
          <h1 className="text-2xl font-semibold uppercase border-b pb-4 mb-6">
            Thông tin tài khoản
          </h1>

          {loading ? (
            <div className="flex justify-center py-10">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600" />
            </div>
          ) : unauthorized || !profile ? (
            <div className="text-center py-8 space-y-4">
              <p className="text-gray-600">
                Bạn chưa đăng nhập. Vui lòng đăng nhập để xem thông tin cá nhân.
              </p>
              <Link
                href="/login"
                className="inline-block px-6 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700"
              >
                Đăng nhập
              </Link>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-2xl font-bold uppercase">
                  {(profile.name || profile.email).charAt(0)}
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-800">
                    {profile.name}
                  </h2>
                  <p className="text-gray-600 text-sm">{profile.email}</p>
                  <span
                    className={`inline-block mt-1 px-2.5 py-0.5 text-xs font-semibold rounded-full ${
                      profile.role === "ADMIN"
                        ? "bg-red-100 text-red-700"
                        : "bg-blue-100 text-blue-700"
                    }`}
                  >
                    {profile.role}
                  </span>
                </div>
              </div>

              <div className="bg-gray-50 rounded-lg p-4 space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">ID tài khoản</span>
                  <span className="font-medium text-gray-800">
                    #{profile.id}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Họ và tên</span>
                  <span className="font-medium text-gray-800">
                    {profile.name}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Email</span>
                  <span className="font-medium text-gray-800">
                    {profile.email}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Tổng đơn hàng đã đặt</span>
                  <span className="font-medium text-blue-600">
                    {profile._count?.orders ?? 0} đơn
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  href="/order-detail"
                  className="px-5 py-2.5 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700"
                >
                  Xem đơn hàng của tôi
                </Link>
                {profile.role === "ADMIN" && (
                  <Link
                    href="/admin"
                    className="px-5 py-2.5 border border-gray-300 text-gray-700 rounded-md text-sm font-medium hover:bg-gray-50"
                  >
                    Trang quản trị
                  </Link>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default UserPage;
