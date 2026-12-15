/*  */
"use client";

import Header from "@/components/Header";
import ShowAllDiscountInCheckout from "@/components/modal/ShowAllDiscountInCheckout";
import ShowDiscountInOrder from "@/components/ShowDiscountInOrder";
import { useCart } from "@/context/CartContext";
import api from "@/lib/api";
import axios from "axios";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "react-toastify";

const CheckoutPage = () => {
  const router = useRouter();
  const { cartItem, fetchCart } = useCart();
  const [showAllDiscount, setShowAllDiscount] = useState(false);

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [shippingAddress, setShippingAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [note, setNote] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"COD" | "ATM">("COD");
  const [loading, setLoading] = useState(false);

  const item = cartItem?.items;
  const shippment = 30000;

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!cartItem?.items || cartItem.items.length === 0) {
      toast.error("Giỏ hàng của bạn đang trống");
      return;
    }

    const receiverName = `${firstName} ${lastName}`.trim();
    if (!receiverName || !phone.trim() || !shippingAddress.trim()) {
      toast.error(
        "Vui lòng nhập đầy đủ họ tên, số điện thoại và địa chỉ nhận hàng",
      );
      return;
    }

    try {
      setLoading(true);

      const res = await api.post("/orders/checkout", {
        receiverName,
        receiverPhone: phone.trim(),
        shipppingAddress: shippingAddress.trim(),
        note: note.trim() || undefined,
        paymentMethod,
      });

      await fetchCart();
      toast.success("Đặt hàng thành công!");

      if (res.data?.paymentUrl) {
        window.location.href = res.data.paymentUrl;
        return;
      }

      router.push("/");
    } catch (error) {
      if (axios.isAxiosError(error)) {
        if (error.response?.status === 401) {
          toast.error("Vui lòng đăng nhập để thanh toán");
          router.push("/login");
          return;
        }
        const data = error.response?.data;
        const msg =
          typeof data?.message === "string"
            ? data.message
            : "Đặt hàng thất bại, vui lòng kiểm tra lại thông tin";
        toast.error(msg);
      } else {
        toast.error("Có lỗi xảy ra khi thanh toán");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Header variant="light" />
      <div className="bg-[#e7f6ff]">
        <div className="max-w-[1240px] mx-auto pt-10">
          <div className="bg-white px-24 py-16">
            <div className="mb-6">
              <h1 className="leading-5 text-[26px] font-sans uppercase">
                Thanh toán
              </h1>
            </div>
            <div>
              {/* Discount code */}
              <div className="border border-black"></div>
              <div className="bg-[#f7f6f7] py-4 px-8 mb-8">
                <ShowDiscountInOrder />
              </div>

              {/* form */}
              <div>
                <form onSubmit={handleCheckout} className="flex ">
                  {/* Left col */}
                  <div className="w-[55%] mr-11">
                    <div className="mb-5">
                      <h3 className="pt-5 pb-3.5 font-bold text-xl uppercase">
                        Chi tiết thanh toán
                      </h3>
                      <div className="border border-[#dddddd]"></div>
                    </div>

                    <div>
                      <div className="w-full flex items-center gap-4 mb-4">
                        {/* Email */}
                        <div className="w-1/2 flex flex-col">
                          <label htmlFor="firstName">Nhập họ</label>
                          <input
                            id="firstName"
                            type="text"
                            required
                            value={firstName}
                            onChange={(e) => setFirstName(e.target.value)}
                            className="p-3 mt-2 border"
                          />
                        </div>
                        {/* Name */}
                        <div className="w-1/2 flex flex-col">
                          <label htmlFor="lastName">Nhập tên</label>
                          <input
                            id="lastName"
                            type="text"
                            required
                            value={lastName}
                            onChange={(e) => setLastName(e.target.value)}
                            className="p-3 mt-2 border"
                          />
                        </div>
                      </div>

                      <div className="flex flex-col mb-4">
                        <label htmlFor="email">Email</label>
                        <input
                          id="email"
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="p-3 mt-2 border"
                        />
                      </div>

                      <div className="flex flex-col mb-4">
                        <label htmlFor="shippingAddress">
                          Địa chỉ nhận hàng
                        </label>
                        <input
                          id="shippingAddress"
                          type="text"
                          required
                          value={shippingAddress}
                          onChange={(e) => setShippingAddress(e.target.value)}
                          className="p-3 mt-2 border"
                        />
                      </div>
                      <div className="flex flex-col mb-4">
                        <label htmlFor="phone">Nhập số điện thoại</label>
                        <input
                          id="phone"
                          type="text"
                          required
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          className="p-3 mt-2 border"
                        />
                      </div>
                      <div className="flex flex-col mb-4">
                        <label htmlFor="note">Ghi chú</label>
                        <input
                          id="note"
                          type="text"
                          value={note}
                          onChange={(e) => setNote(e.target.value)}
                          className="p-3 mt-2 border"
                        />
                      </div>
                    </div>
                  </div>
                  {/* Right col */}
                  <div className="w-[45%] px-7 border border-[#dddddd]">
                    <div>
                      <h3 className="pt-7 pb-5 text-[19px] font-bold uppercase">
                        Đơn hàng của bạn
                      </h3>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[#364151] font-semibold">
                        Sản phẩm
                      </span>
                      <span className="text-[#364151] font-semibold">Giá</span>
                    </div>
                    <div className="mb-8">
                      <div className="border border-[#dddddd] mt-3.5"></div>

                      {/* Render product */}
                      {item?.map((item) => (
                        <div key={item.id}>
                          <div className="flex justify-between items-center mt-3.5">
                            <span className="max-w-[250px]">
                              {item.product.name}
                              <br />
                              <p>x{item.quantity}</p>
                            </span>
                            <span>
                              {Number(item.product.price).toLocaleString()}
                            </span>
                          </div>
                          <div className="border border-[#dddddd] my-3.5"></div>
                        </div>
                      ))}
                      {/*  */}

                      <div className="flex items-center justify-between">
                        <span>Tổng cộng</span>
                        <span>
                          {(cartItem?.totalAmount ?? 0).toLocaleString()}
                        </span>
                      </div>
                      <div className="border border-[#dddddd] my-3.5"></div>
                      <div className="flex items-center justify-between">
                        <span>Giảm giá: </span>
                        <span>
                          -{(cartItem?.discountAmount ?? 0).toLocaleString()}
                        </span>
                      </div>
                      <div className="border border-[#dddddd] my-3.5"></div>
                      <div className="flex items-center justify-between">
                        <span>Vận chuyển</span>
                        <span>+{shippment.toLocaleString()}</span>
                      </div>
                      <div className="border border-[#dddddd] my-3.5"></div>
                      <div className="flex items-center justify-between">
                        <span>Tổng đơn hàng</span>
                        <span>
                          {(
                            (cartItem?.finalAmount ?? 0) + shippment
                          ).toLocaleString()}
                        </span>
                      </div>
                      <div className="border border-[#dddddd] my-3.5"></div>
                    </div>

                    {/* <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        setShowAllDiscount(true);
                      }}
                      className="w-full py-3 px-6 my-2 border cursor-pointer"
                    >
                      Xem các mã giảm giá có sẵn
                    </button> */}

                    <div className="border border-black"></div>
                    <div className="py-4 px-5 bg-[#f7f6f7] mb-8 space-y-3">
                      <label className="flex items-center gap-3 cursor-pointer">
                        <input
                          type="radio"
                          name="paymentMethod"
                          value="COD"
                          checked={paymentMethod === "COD"}
                          onChange={() => setPaymentMethod("COD")}
                        />
                        <span className="text-[#364151] font-medium">
                          Thanh toán khi nhận hàng (COD)
                        </span>
                      </label>

                      <label className="flex items-center gap-3 cursor-pointer">
                        <input
                          type="radio"
                          name="paymentMethod"
                          value="ATM"
                          checked={paymentMethod === "ATM"}
                          onChange={() => setPaymentMethod("ATM")}
                        />
                        <span className="text-[#364151] font-medium">
                          Chuyển khoản / Thẻ ATM
                        </span>
                      </label>
                    </div>

                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full py-4 px-7 bg-blue-600 text-white uppercase font-medium rounded-md mb-8 border border-transparent hover:border-blue-600 hover:bg-white hover:text-blue-600 cursor-pointer transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {loading ? "Đang xử lý..." : "Thanh Toán"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* {showAllDiscount && (
        <ShowAllDiscountInCheckout
          showAllDiscount={showAllDiscount}
          setShowAllDiscount={setShowAllDiscount}
        />
      )} */}
    </>
  );
};

export default CheckoutPage;
