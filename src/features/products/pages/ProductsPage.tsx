import AddIcon from '@mui/icons-material/Add';

import {
  Alert,
  Box,
  Button,
  Container,
  Stack,
  Typography,
} from '@mui/material';

import { useState } from 'react';
import toast from 'react-hot-toast';

import { ConfirmDialog } from '../../../components/ConfirmDialog';

import {
  useAddProductMutation,
  useDeleteProductMutation,
  useGetProductsQuery,
  useUpdateProductMutation,
} from '../api/productsApi';

import { ProductFilters } from '../components/ProductFilters';
import { ProductFormDialog } from '../components/ProductFormDialog';
import { ProductTable } from '../components/ProductTable';
import { useProductQueryParams } from '../hooks/useProductQueryParams';

import type {
  Product,
  ProductFormValues,
} from '../types/product.types';

export function ProductsPage() {
  const {
    params,
    updateParams,
    resetFilters,
  } = useProductQueryParams();

  const [formDialogOpen, setFormDialogOpen] =
    useState(false);

  const [selectedProduct, setSelectedProduct] =
    useState<Product | undefined>();

  const [productToDelete, setProductToDelete] =
    useState<Product | undefined>();

  const {
    data,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useGetProductsQuery(params);

  const [addProduct] = useAddProductMutation();
  const [updateProduct] = useUpdateProductMutation();
  const [deleteProduct, deleteState] =
    useDeleteProductMutation();

  const openCreateDialog = () => {
    setSelectedProduct(undefined);
    setFormDialogOpen(true);
  };

  const openEditDialog = (product: Product) => {
    setSelectedProduct(product);
    setFormDialogOpen(true);
  };

  const closeFormDialog = () => {
    setFormDialogOpen(false);
    setSelectedProduct(undefined);
  };

  const handleFormSubmit = async (
    values: ProductFormValues,
  ) => {
    try {
      if (selectedProduct) {
        await updateProduct({
          id: selectedProduct.id,
          data: values,
        }).unwrap();

        toast.success('Product updated successfully.');
      } else {
        await addProduct(values).unwrap();

        toast.success('Product added successfully.');

        updateParams({
          page: 1,
        });
      }

      closeFormDialog();
    } catch (error) {
      toast.error(
        selectedProduct
          ? 'Update failed. Changes were rolled back.'
          : 'Could not add the product.',
      );

      throw error;
    }
  };

  const handleDelete = async () => {
    if (!productToDelete) {
      return;
    }

    const product = productToDelete;

    setProductToDelete(undefined);

    try {
      await deleteProduct(product.id).unwrap();

      toast.success('Product deleted successfully.');

      const remainingItems =
        (data?.items.length ?? 0) - 1;

      if (remainingItems === 0 && params.page > 1) {
        updateParams({
          page: params.page - 1,
        });
      }
    } catch {
      toast.error(
        'Delete failed. The product was restored.',
      );
    }
  };

  return (
    <Container
      maxWidth="xl"
      sx={{
        py: 4,
      }}
    >
      <Stack spacing={3}>
        <Stack
          direction={{
            xs: 'column',
            sm: 'row',
          }}
          justifyContent="space-between"
          alignItems={{
            xs: 'stretch',
            sm: 'center',
          }}
          spacing={2}
        >
          <Box>
            <Typography variant="h4" fontWeight={700}>
              Products
            </Typography>

            <Typography color="text.secondary">
              Manage your product catalog.
            </Typography>
          </Box>

          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={openCreateDialog}
          >
            Add product
          </Button>
        </Stack>

        <ProductFilters
          params={params}
          onChange={updateParams}
          onReset={resetFilters}
        />

        {isFetching && !isLoading && (
          <Typography
            variant="caption"
            color="text.secondary"
          >
            Updating results...
          </Typography>
        )}

        {isError ? (
          <Alert
            severity="error"
            action={
              <Button
                color="inherit"
                size="small"
                onClick={() => refetch()}
              >
                Retry
              </Button>
            }
          >
            Products could not be loaded.
          </Alert>
        ) : (
          <ProductTable
            products={data?.items ?? []}
            total={data?.total ?? 0}
            page={params.page}
            limit={params.limit}
            isLoading={isLoading}
            onPageChange={(page) => {
              updateParams({ page });
            }}
            onLimitChange={(limit) => {
              updateParams({
                page: 1,
                limit,
              });
            }}
            onEdit={openEditDialog}
            onDelete={setProductToDelete}
          />
        )}
      </Stack>

      <ProductFormDialog
        open={formDialogOpen}
        product={selectedProduct}
        onClose={closeFormDialog}
        onSubmit={handleFormSubmit}
      />

      <ConfirmDialog
        open={Boolean(productToDelete)}
        title="Delete product?"
        description={`Are you sure you want to delete "${
          productToDelete?.name ?? ''
        }"?`}
        loading={deleteState.isLoading}
        onClose={() => setProductToDelete(undefined)}
        onConfirm={handleDelete}
      />
    </Container>
  );
}
