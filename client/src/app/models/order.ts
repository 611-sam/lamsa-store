export interface IOrderItem {
  product: string;
  name: string;
  price: number;
  quantity: number;
  image?: string;
}

export interface IShippingAddress {
  fullName: string;
  phone: string;
  city: string;
  street: string;
  notes?: string;
}

export type OrderStatus = 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';

export interface IOrder {
  _id?: string;
  orderNumber: string;
  user?: string | { _id: string; name: string; email: string };
  items: IOrderItem[];
  itemsTotal: number;
  shipping: number;
  discount: number;
  couponCode?: string;
  total: number;
  status: OrderStatus;
  paymentMethod?: string;
  shippingAddress: IShippingAddress;
  statusHistory?: { status: OrderStatus; at: string }[];
  createdAt?: string;
}
