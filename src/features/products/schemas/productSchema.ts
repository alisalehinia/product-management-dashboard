import * as Yup from 'yup';
import type {
  ProductFormValues,
} from '../types/product.types';

export const productSchema: Yup.ObjectSchema<ProductFormValues> =
  Yup.object({
    name: Yup.string()
      .trim()
      .required('Product name is required.')
      .min(3, 'Name must be at least 3 characters.')
      .max(100, 'Name cannot exceed 100 characters.'),

    sku: Yup.string()
      .trim()
      .required('SKU is required.')
      .min(3, 'SKU must be at least 3 characters.')
      .max(30, 'SKU cannot exceed 30 characters.')
      .matches(
        /^[A-Za-z0-9-]+$/,
        'SKU can only contain letters, numbers and hyphens.',
      ),

    description: Yup.string()
      .trim()
      .required('Description is required.')
      .min(
        10,
        'Description must be at least 10 characters.',
      )
      .max(
        500,
        'Description cannot exceed 500 characters.',
      ),

    category: Yup.mixed<ProductFormValues['category']>()
      .oneOf([
        'Electronics',
        'Clothing',
        'Books',
        'Home',
        'Other',
      ])
      .required('Category is required.'),

    status: Yup.mixed<ProductFormValues['status']>()
      .oneOf(['active', 'inactive', 'draft'])
      .required('Status is required.'),

    price: Yup.number()
      .typeError('Price must be a number.')
      .required('Price is required.')
      .moreThan(0, 'Price must be greater than zero.')
      .max(1_000_000_000, 'Price is too large.'),

    stock: Yup.number()
      .typeError('Stock must be a number.')
      .required('Stock is required.')
      .integer('Stock must be an integer.')
      .min(0, 'Stock cannot be negative.')
      .max(1_000_000, 'Stock is too large.'),

    weight: Yup.number()
      .nullable()
      .transform((value, originalValue) => {
        return originalValue === '' ? null : value;
      })
      .when('category', {
        is: 'Electronics',
        then: (schema) =>
          schema
            .required(
              'Weight is required for Electronics.',
            )
            .moreThan(
              0,
              'Weight must be greater than zero for Electronics.',
            ),
        otherwise: (schema) =>
          schema.min(0, 'Weight cannot be negative.'),
      }),
  });
