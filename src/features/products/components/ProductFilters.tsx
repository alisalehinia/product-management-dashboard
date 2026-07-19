import {
  Button,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
} from '@mui/material';

import debounce from 'lodash.debounce';
import {
  useEffect,
  useMemo,
  useState,
} from 'react';

import {
  PRODUCT_CATEGORIES,
  PRODUCT_STATUSES,
  type ProductListParams,
} from '../types/product.types';

type ProductFiltersProps = {
  params: ProductListParams;

  onChange: (
    updates: Partial<ProductListParams>,
    options?: {
      replace?: boolean;
    },
  ) => void;

  onReset: () => void;
};

export function ProductFilters({
  params,
  onChange,
  onReset,
}: ProductFiltersProps) {
  const [searchValue, setSearchValue] = useState(
    params.search,
  );

  useEffect(() => {
    setSearchValue(params.search);
  }, [params.search]);

  const debouncedSearch = useMemo(
    () =>
      debounce((value: string) => {
        onChange(
          {
            search: value,
            page: 1,
          },
          {
            replace: true,
          },
        );
      }, 500),
    [onChange],
  );

  useEffect(() => {
    return () => {
      debouncedSearch.cancel();
    };
  }, [debouncedSearch]);

  return (
    <Stack
      direction={{
        xs: 'column',
        md: 'row',
      }}
      spacing={2}
    >
      <TextField
        fullWidth
        label="Search by name or SKU"
        value={searchValue}
        onChange={(event) => {
          const value = event.target.value;

          setSearchValue(value);
          debouncedSearch(value.trim());
        }}
      />

      <FormControl
        sx={{
          minWidth: 180,
        }}
      >
        <InputLabel>Status</InputLabel>

        <Select
          label="Status"
          value={params.status}
          onChange={(event) => {
            onChange({
              status: event.target
                .value as ProductListParams['status'],
              page: 1,
            });
          }}
        >
          <MenuItem value="">All statuses</MenuItem>

          {PRODUCT_STATUSES.map((status) => (
            <MenuItem key={status} value={status}>
              {status}
            </MenuItem>
          ))}
        </Select>
      </FormControl>

      <FormControl
        sx={{
          minWidth: 180,
        }}
      >
        <InputLabel>Category</InputLabel>

        <Select
          label="Category"
          value={params.category}
          onChange={(event) => {
            onChange({
              category: event.target
                .value as ProductListParams['category'],
              page: 1,
            });
          }}
        >
          <MenuItem value="">All categories</MenuItem>

          {PRODUCT_CATEGORIES.map((category) => (
            <MenuItem key={category} value={category}>
              {category}
            </MenuItem>
          ))}
        </Select>
      </FormControl>

      <Button
        variant="outlined"
        color="inherit"
        onClick={onReset}
      >
        Reset
      </Button>
    </Stack>
  );
}
