export type StockStatus = 'instock' | 'outofstock' | 'onbackorder';

/* ---------- Lo que devuelve la API ---------- */

export interface ProductImageRaw {
  src: string;
  name: string;
  alt: string;
  srcset: string;
  sizes: string;
  thumbnail: string;
}

export interface ProductRaw {
  id: number;
  name: string;
  short_description: string;
  slug: string;
  permalink: string;
  sku: string;
  price: string;
  regular_price: string;
  sale_price: string;
  stock_status: StockStatus;
  images: ProductImageRaw[];
}

/* ---------- Lo que usa la aplicación ---------- */

export type ProductImage = Omit<ProductImageRaw, 'name'>;

export interface ProductPricing {
  current: number;
  regular: number;
  sale: number | null;
  onSale: boolean;
  discountPercent: number;
}

export interface Product {
  id: number;
  sku: string;
  name: string;
  shortDescription: string;
  slug: string;
  url: string;
  inStock: boolean;
  stockStatus: StockStatus;
  pricing: ProductPricing;
  images: ProductImage[];
}

export type ProductList = Product[];

export interface Paginated<T> {
  items: T[];
  total: number;
  totalPages: number;
  page: number;
}

export interface GetProductsParams {
  page?: number;
  perPage?: number;
  search?: string;
  signal?: AbortSignal;
}