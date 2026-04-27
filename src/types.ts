
// Import React to resolve React namespace issues
import React from 'react';

export interface ProductColor {
  name: string;
  hex: string;
}

export interface Product {
  id: string;
  name: string;
  brand: string;
  category: string;
  price: number;
  old_price?: number;
  image: string;
  images: string[];
  description: string;
  specs: {
    storage?: string[];
    colors?: ProductColor[];
    connectivity?: string[];
    [key: string]: any;
  };
  rating: number;
  reviews: number;
  is_trending?: boolean;
  isNew?: boolean;
  stock: number;
  sold_24h?: number;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  image: string;
  itemCount: number;
}

export interface CartItem extends Product {
  quantity: number;
}

export interface NavItem {
  label: string;
  path: string;
  icon: React.ReactNode;
}
