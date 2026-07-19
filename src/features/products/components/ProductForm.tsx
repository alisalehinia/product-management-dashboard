import {
  Button,
  CircularProgress,
  MenuItem,
  Stack,
  TextField,
} from '@mui/material';

import { useFormik } from 'formik';

import { useLazyCheckSkuQuery } from '../api/productsApi';
import { productSchema } from '../schemas/productSchema';

import {
  PRODUCT_CATEGORIES,
  PRODUCT_STATUSES,
  type Product,
  type ProductFormValues,
} from '../types/product.types';

type ProductFormProps = {
  product?: Product;
  onSubmit: (values: ProductFormValues) => Promise<void>;
  onCancel: () => void;
};

const getInitialValues = (
  product?: Product,
): ProductFormValues => ({
  name: product?.name ?? '',
  sku: product?.sku ?? '',
  description: product?.description ?? '',
  category: product?.category ?? '',
  status: product?.status ?? '',
  price: product?.price ?? '',
  stock: product?.stock ?? '',
  weight: product?.weight ?? '',
});

export function ProductForm({
  product,
  onSubmit,
  onCancel,
}: ProductFormProps) {
  const [checkSku, { isFetching: isCheckingSku }] =
    useLazyCheckSkuQuery();

  const validateSku = async (sku: string) => {
    const normalizedSku = sku.trim();

    if (!normalizedSku) {
      return undefined;
    }

    try {
      const result = await checkSku({
        sku: normalizedSku,
        excludeId: product?.id,
      }).unwrap();

      return result.available
        ? undefined
        : 'This SKU is already in use.';
    } catch {
      return 'Could not check SKU availability.';
    }
  };

  const formik = useFormik<ProductFormValues>({
    initialValues: getInitialValues(product),
    validationSchema: productSchema,
    enableReinitialize: true,
    validateOnBlur: true,
    validateOnChange: true,

    onSubmit: async (values, helpers) => {
      const skuError = await validateSku(values.sku);

      if (skuError) {
        helpers.setFieldError('sku', skuError);
        helpers.setSubmitting(false);
        return;
      }

      try {
        await onSubmit({
          ...values,
          name: values.name.trim(),
          sku: values.sku.trim().toUpperCase(),
          description: values.description.trim(),
        });
      } finally {
        helpers.setSubmitting(false);
      }
    },
  });

  const fieldProps = (
    name: keyof ProductFormValues,
  ) => ({
    name,
    value: formik.values[name],
    onChange: formik.handleChange,
    onBlur: formik.handleBlur,
    error:
      formik.touched[name] &&
      Boolean(formik.errors[name]),
    helperText:
      formik.touched[name] &&
      typeof formik.errors[name] === 'string'
        ? formik.errors[name]
        : undefined,
  });

  return (
    <Stack
      component="form"
      spacing={2}
      onSubmit={formik.handleSubmit}
    >
      <TextField
        label="Product name"
        {...fieldProps('name')}
      />

      <TextField
        label="SKU"
        name="sku"
        value={formik.values.sku}
        onChange={(event) => {
          formik.setFieldValue(
            'sku',
            event.target.value.toUpperCase(),
          );
        }}
        onBlur={async (event) => {
          formik.handleBlur(event);

          const skuError = await validateSku(
            event.target.value,
          );

          if (skuError) {
            formik.setFieldError('sku', skuError);
          }
        }}
        error={
          formik.touched.sku &&
          Boolean(formik.errors.sku)
        }
        helperText={
          isCheckingSku
            ? 'Checking SKU availability...'
            : formik.touched.sku
              ? formik.errors.sku
              : undefined
        }
        InputProps={{
          endAdornment: isCheckingSku ? (
            <CircularProgress size={18} />
          ) : null,
        }}
      />

      <TextField
        label="Description"
        multiline
        minRows={3}
        inputProps={{
          maxLength: 500,
        }}
        {...fieldProps('description')}
      />

      <TextField
        select
        label="Category"
        {...fieldProps('category')}
      >
        {PRODUCT_CATEGORIES.map((category) => (
          <MenuItem key={category} value={category}>
            {category}
          </MenuItem>
        ))}
      </TextField>

      <TextField
        select
        label="Status"
        {...fieldProps('status')}
      >
        {PRODUCT_STATUSES.map((status) => (
          <MenuItem key={status} value={status}>
            {status}
          </MenuItem>
        ))}
      </TextField>

      <TextField
        type="number"
        label="Price"
        {...fieldProps('price')}
      />

      <TextField
        type="number"
        label="Stock"
        {...fieldProps('stock')}
      />

      <TextField
        type="number"
        label="Weight"
        {...fieldProps('weight')}
        helperText={
          formik.values.category === 'Electronics'
            ? formik.errors.weight ||
              'Weight is required for Electronics.'
            : formik.errors.weight
        }
      />

      <Stack
        direction="row"
        justifyContent="flex-end"
        spacing={1}
      >
        <Button
          type="button"
          color="inherit"
          onClick={onCancel}
          disabled={formik.isSubmitting}
        >
          Cancel
        </Button>

        <Button
          type="submit"
          variant="contained"
          disabled={
            formik.isSubmitting ||
            isCheckingSku
          }
          startIcon={
            formik.isSubmitting ? (
              <CircularProgress
                size={18}
                color="inherit"
              />
            ) : undefined
          }
        >
          {product ? 'Save changes' : 'Add product'}
        </Button>
      </Stack>
    </Stack>
  );
}
