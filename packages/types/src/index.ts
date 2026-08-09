export interface User {
  id: string;
  name: string;
  email: string;
  role: 'customer' | 'admin';
  createdAt: Date;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  imageUrl: string | null;
  sortOrder: number;
}

export interface SizeOption {
  size: string; // e.g. Single, Queen, King
  price: number;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  categoryId: string;
  description: string;
  firmnessLevel: string;
  material: string;
  sizeOptions: SizeOption[];
  basePrice: number;
  discountPrice: number | null;
  stock: number;
  warrantyYears: number;
  trialNights: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  images: ProductImage[];
  category?: Category;
}

export interface ProductImage {
  id: string;
  productId: string;
  url: string;
  altText: string | null;
  sortOrder: number;
}

export interface OrderItem {
  id: string;
  orderId: string;
  productId: string;
  size: string;
  quantity: number;
  priceAtPurchase: number;
  product?: Product;
}

export interface Order {
  id: string;
  userId: string;
  status: 'PENDING' | 'PAID' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';
  totalAmount: number;
  shippingAddress: string;
  paymentId: string | null;
  createdAt: Date;
  items: OrderItem[];
  user?: User;
}

export interface Review {
  id: string;
  productId: string;
  userId: string;
  rating: number;
  comment: string;
  createdAt: Date;
  approved: boolean;
  user?: User;
  product?: Product;
}
