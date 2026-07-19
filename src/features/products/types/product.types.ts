export const PRODUCT_STATUSES = ['active', 'inactive', 'draft'] as const;

export const PRODUCT_CATEGORIES = [
  'Electronics',
  'Clothing',
  'Books',
  'Home',
  'Other',
] as const;

export type ProductStatus = (typeof PRODUCT_STATUSES)[number];

export type ProductCategory = (typeof PRODUCT_CATEGORIES)[number];

export interface Product {
  id: string;
  name: string;
  sku: string;
  description: string;
  category: ProductCategory;
  status: ProductStatus;
  price: number;
  stock: number;
  weight: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface ProductFormValues {
  name: string;
  sku: string;
  description: string;
  category: ProductCategory | '';
  status: ProductStatus | '';
  price: number | '';
  stock: number | '';
  weight: number | '';
}

export interface ProductListParams {
  page: number;
  limit: number;
  search: string;
  status: ProductStatus | '';
  category: ProductCategory | '';
}

export interface PaginatedProductsResponse {
  items: Product[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface SkuAvailabilityResponse {
  sku: string;
  available: boolean;
}
