import {
  Dialog,
  DialogContent,
  DialogTitle,
} from '@mui/material';

import type {
  Product,
  ProductFormValues,
} from '../types/product.types';

import { ProductForm } from './ProductForm';

type ProductFormDialogProps = {
  open: boolean;
  product?: Product;
  onClose: () => void;
  onSubmit: (values: ProductFormValues) => Promise<void>;
};

export function ProductFormDialog({
  open,
  product,
  onClose,
  onSubmit,
}: ProductFormDialogProps) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="sm"
    >
      <DialogTitle>
        {product ? 'Edit product' : 'Add product'}
      </DialogTitle>

      <DialogContent dividers>
        <ProductForm
          product={product}
          onSubmit={onSubmit}
          onCancel={onClose}
        />
      </DialogContent>
    </Dialog>
  );
}
