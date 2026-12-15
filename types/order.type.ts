export type OrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "SHIPPING"
  | "COMPLETED"
  | "CANCELLED";

export type PaymentMethod = "COD" | "ATM";

export type OrderItemType = {
  id: number;
  orderId: number;
  productId: number;
  quantity: number;
  price: string | number;
  product: {
    id: number;
    name: string;
    image: string | null;
    slug: string | null;
  };
};

export type OrderType = {
  id: number;
  userId: number;
  user?: {
    id: number;
    name: string;
    email: string;
  };
  totalAmount: string | number;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  receiverName: string;
  receiverPhone: string;
  shipppingAddress: string;
  note?: string | null;
  createdAt: string;
  items: OrderItemType[];
};
