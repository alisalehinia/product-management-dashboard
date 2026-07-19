import {
  describe,
  expect,
  it,
} from 'vitest';

import { productSchema } from './productSchema';

const validProduct = {
  name: 'Wireless Keyboard',
  sku: 'KEYBOARD-001',
  description: 'A wireless mechanical keyboard.',
  category: 'Electronics' as const,
  status: 'active' as const,
  price: 100,
  stock: 20,
  weight: 1,
};

describe('productSchema', () => {
  it('accepts a valid product', async () => {
    await expect(
      productSchema.validate(validProduct),
    ).resolves.toBeDefined();
  });

  it('requires weight greater than zero for Electronics', async () => {
    await expect(
      productSchema.validate({
        ...validProduct,
        weight: 0,
      }),
    ).rejects.toThrow(
      'Weight must be greater than zero for Electronics.',
    );
  });

  it('allows an empty weight for non-electronic products', async () => {
    await expect(
      productSchema.validate({
        ...validProduct,
        category: 'Books',
        weight: '',
      }),
    ).resolves.toBeDefined();
  });
});
