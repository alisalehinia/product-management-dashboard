import { randomUUID } from 'node:crypto';

export type ServerProduct = {
  id: string;
  name: string;
  sku: string;
  description: string;
  category: string;
  status: string;
  price: number;
  stock: number;
  weight: number | null;
  createdAt: string;
  updatedAt: string;
};

const categories = [
  'Electronics',
  'Clothing',
  'Books',
  'Home',
  'Other',
];

const statuses = ['active', 'inactive', 'draft'];

export const products: ServerProduct[] = Array.from(
  { length: 5000 },
  (_, index) => {
    const now = new Date().toISOString();
    const category = categories[index % categories.length];

    return {
      id: randomUUID(),
      name: `Product ${index + 1}`,
      sku: `SKU-${String(index + 1).padStart(6, '0')}`,
      description: `Description for product ${index + 1}`,
      category,
      status: statuses[index % statuses.length],
      price: (index + 1) * 10,
      stock: index % 250,
      weight: category === 'Electronics' ? (index % 10) + 1 : null,
      createdAt: now,
      updatedAt: now,
    };
  },
);
