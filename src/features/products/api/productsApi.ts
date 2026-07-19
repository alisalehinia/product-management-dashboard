import {
  createApi,
  fetchBaseQuery,
} from '@reduxjs/toolkit/query/react';

import type {
  PaginatedProductsResponse,
  Product,
  ProductFormValues,
  ProductListParams,
  SkuAvailabilityResponse,
} from '../types/product.types';

type UpdateProductRequest = {
  id: string;
  data: ProductFormValues;
};

type CheckSkuRequest = {
  sku: string;
  excludeId?: string;
};

export const productsApi = createApi({
  reducerPath: 'productsApi',

  baseQuery: fetchBaseQuery({
    baseUrl: import.meta.env.VITE_API_BASE_URL,
  }),

  tagTypes: ['Product'],

  endpoints: (builder) => ({
    getProducts: builder.query<
      PaginatedProductsResponse,
      ProductListParams
    >({
      query: (params) => ({
        url: '/products',
        params,
      }),

      providesTags: (result) =>
        result
          ? [
              ...result.items.map((product) => ({
                type: 'Product' as const,
                id: product.id,
              })),
              {
                type: 'Product' as const,
                id: 'LIST',
              },
            ]
          : [
              {
                type: 'Product' as const,
                id: 'LIST',
              },
            ],
    }),

    checkSku: builder.query<
      SkuAvailabilityResponse,
      CheckSkuRequest
    >({
      query: ({ sku, excludeId }) => ({
        url: '/products/check-sku',
        params: {
          sku,
          excludeId,
        },
      }),
    }),

    addProduct: builder.mutation<Product, ProductFormValues>({
      query: (body) => ({
        url: '/products',
        method: 'POST',
        body,
      }),

      invalidatesTags: [
        {
          type: 'Product',
          id: 'LIST',
        },
      ],
    }),

    updateProduct: builder.mutation<
      Product,
      UpdateProductRequest
    >({
      query: ({ id, data }) => ({
        url: `/products/${id}`,
        method: 'PUT',
        body: data,
      }),

      async onQueryStarted(
        { id, data },
        { dispatch, getState, queryFulfilled },
      ) {
        const state = getState() as {
          productsApi: {
            queries: Record<
              string,
              {
                originalArgs?: ProductListParams;
              }
            >;
          };
        };

        const activeQueries = Object.values(
          state.productsApi.queries,
        ).filter((query) => query.originalArgs);

        const patchResults = activeQueries.map((query) => {
          const args = query.originalArgs as ProductListParams;

          return dispatch(
            productsApi.util.updateQueryData(
              'getProducts',
              args,
              (draft) => {
                const product = draft.items.find(
                  (item) => item.id === id,
                );

                if (product) {
                  Object.assign(product, data, {
                    updatedAt: new Date().toISOString(),
                  });
                }
              },
            ),
          );
        });

        try {
          const { data: serverProduct } = await queryFulfilled;

          activeQueries.forEach((query) => {
            const args = query.originalArgs as ProductListParams;

            dispatch(
              productsApi.util.updateQueryData(
                'getProducts',
                args,
                (draft) => {
                  const index = draft.items.findIndex(
                    (item) => item.id === id,
                  );

                  if (index !== -1) {
                    draft.items[index] = serverProduct;
                  }
                },
              ),
            );
          });
        } catch {
          patchResults.forEach((patchResult) => {
            patchResult.undo();
          });
        }
      },
    }),

    deleteProduct: builder.mutation<Product, string>({
      query: (id) => ({
        url: `/products/${id}`,
        method: 'DELETE',
      }),

      async onQueryStarted(
        id,
        { dispatch, getState, queryFulfilled },
      ) {
        const state = getState() as {
          productsApi: {
            queries: Record<
              string,
              {
                originalArgs?: ProductListParams;
              }
            >;
          };
        };

        const activeQueries = Object.values(
          state.productsApi.queries,
        ).filter((query) => query.originalArgs);

        const patchResults = activeQueries.map((query) => {
          const args = query.originalArgs as ProductListParams;

          return dispatch(
            productsApi.util.updateQueryData(
              'getProducts',
              args,
              (draft) => {
                const productExists = draft.items.some(
                  (product) => product.id === id,
                );

                if (!productExists) {
                  return;
                }

                draft.items = draft.items.filter(
                  (product) => product.id !== id,
                );

                draft.total = Math.max(0, draft.total - 1);
                draft.totalPages = Math.ceil(
                  draft.total / draft.limit,
                );
              },
            ),
          );
        });

        try {
          await queryFulfilled;
        } catch {
          patchResults.forEach((patchResult) => {
            patchResult.undo();
          });
        }
      },
    }),
  }),
});

export const {
  useGetProductsQuery,
  useLazyCheckSkuQuery,
  useAddProductMutation,
  useUpdateProductMutation,
  useDeleteProductMutation,
} = productsApi;
