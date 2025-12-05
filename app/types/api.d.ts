// app/types/api.d.ts

export interface Category {
  categoryId: number;
  categoryName: string;
}

export interface Product {
  productId: number;
  productName: string;
  image: string;
  description?: string;
  quantity?: number;
  price: number;
  discount?: number;
  specialPrice: number;
  category?: Category;
}

export interface CartProduct extends Product {
  cartQuantity?: number;
}

export interface Cart {
  cartId: number;
  totalPrice: number;
  products: CartProduct[];
}

export interface OrderItem {
  orderItemId: number;
  quantity: number;
  product: Product;
}

export type OrderStatus = "PENDING" | "DELIVERED" | "CANCELLED";

export interface Order {
  orderId: number;
  orderDate: string;
  totalAmount: number;
  orderStatus: OrderStatus;
  orderItems: OrderItem[];
}

export interface ApiResponse<T> {
  data: T;
  status: number;
}
