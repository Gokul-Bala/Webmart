import type { PlaceHolderImages } from "./placeholder-images";

export type Product = {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  rating: number;
  reviewCount: number;
  stock: number;
  image: (typeof PlaceHolderImages)[number]['id'];
};

export type CartItem = {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image: (typeof PlaceHolderImages)[number]['id'];
};

export type Order = {
  id: string;
  userId: string;
  date: string;
  items: CartItem[];
  total: number;
  status: 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';
  shippingAddress: {
    name: string;
    address: string;
    city: string;
    zip: string;
  };
};

export interface UserProfile {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  address: string;
  isAdmin?: boolean;
}

export type Review = {
    id: string;
    userId: string;
    userName: string;
    productId: string;
    rating: number;
    comment: string;
    createdAt: string; // ISO 8601 date string
};

    