import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';

import {
  PRODUCT_CATEGORIES,
  PRODUCT_STATUSES,
  type ProductCategory,
  type ProductListParams,
  type ProductStatus,
} from '../types/product.types';

const parsePositiveNumber = (
  value: string | null,
  fallback: number,
) => {
  const parsedValue = Number(value);

  return Number.isInteger(parsedValue) && parsedValue > 0
    ? parsedValue
    : fallback;
};

const isProductStatus = (
  value: string,
): value is ProductStatus =>
  PRODUCT_STATUSES.includes(value as ProductStatus);

const isProductCategory = (
  value: string,
): value is ProductCategory =>
  PRODUCT_CATEGORIES.includes(value as ProductCategory);

export function useProductQueryParams() {
  const [searchParams, setSearchParams] = useSearchParams();

  const params = useMemo<ProductListParams>(() => {
    const statusValue = searchParams.get('status') ?? '';
    const categoryValue = searchParams.get('category') ?? '';

    return {
      page: parsePositiveNumber(
        searchParams.get('page'),
        1,
      ),
      limit: parsePositiveNumber(
        searchParams.get('limit'),
        10,
      ),
      search: searchParams.get('search') ?? '',
      status: isProductStatus(statusValue)
        ? statusValue
        : '',
      category: isProductCategory(categoryValue)
        ? categoryValue
        : '',
    };
  }, [searchParams]);

  const updateParams = useCallback(
    (
      updates: Partial<ProductListParams>,
      options?: {
        replace?: boolean;
      },
    ) => {
      const nextParams = new URLSearchParams(searchParams);

      Object.entries(updates).forEach(([key, value]) => {
        const normalizedValue = String(value ?? '').trim();

        if (!normalizedValue) {
          nextParams.delete(key);
        } else {
          nextParams.set(key, normalizedValue);
        }
      });

      setSearchParams(nextParams, {
        replace: options?.replace ?? false,
      });
    },
    [searchParams, setSearchParams],
  );

  const resetFilters = useCallback(() => {
    setSearchParams({
      page: '1',
      limit: String(params.limit),
    });
  }, [params.limit, setSearchParams]);

  return {
    params,
    updateParams,
    resetFilters,
  };
}
