import {
  Chip,
  IconButton,
  Paper,
  Skeleton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  Tooltip,
  Typography,
} from '@mui/material';

import DeleteIcon from '@mui/icons-material/Delete';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';

import type { Product } from '../types/product.types';

type ProductTableProps = {
  products: Product[];
  total: number;
  page: number;
  limit: number;
  isLoading: boolean;
  onPageChange: (page: number) => void;
  onLimitChange: (limit: number) => void;
  onEdit: (product: Product) => void;
  onDelete: (product: Product) => void;
};

export function ProductTable({
  products,
  total,
  page,
  limit,
  isLoading,
  onPageChange,
  onLimitChange,
  onEdit,
  onDelete,
}: ProductTableProps) {
  return (
    <Paper variant="outlined">
      <TableContainer>
        <Table sx={{ minWidth: 900 }}>
          <TableHead>
            <TableRow>
              <TableCell>Name</TableCell>
              <TableCell>SKU</TableCell>
              <TableCell>Category</TableCell>
              <TableCell>Status</TableCell>
              <TableCell align="right">Price</TableCell>
              <TableCell align="right">Stock</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {isLoading &&
              Array.from({ length: limit }).map(
                (_, index) => (
                  <TableRow key={index}>
                    {Array.from({ length: 7 }).map(
                      (_, cellIndex) => (
                        <TableCell key={cellIndex}>
                          <Skeleton />
                        </TableCell>
                      ),
                    )}
                  </TableRow>
                ),
              )}

            {!isLoading && products.length === 0 && (
              <TableRow>
                <TableCell colSpan={7}>
                  <Stack
                    alignItems="center"
                    spacing={1}
                    py={6}
                  >
                    <Typography variant="h6">
                      No products found
                    </Typography>

                    <Typography color="text.secondary">
                      Try changing the search or filters.
                    </Typography>
                  </Stack>
                </TableCell>
              </TableRow>
            )}

            {!isLoading &&
              products.map((product) => (
                <TableRow
                  hover
                  key={product.id}
                >
                  <TableCell>{product.name}</TableCell>

                  <TableCell>{product.sku}</TableCell>

                  <TableCell>
                    {product.category}
                  </TableCell>

                  <TableCell>
                    <Chip
                      size="small"
                      label={product.status}
                      color={
                        product.status === 'active'
                          ? 'success'
                          : product.status === 'inactive'
                            ? 'default'
                            : 'warning'
                      }
                    />
                  </TableCell>

                  <TableCell align="right">
                    {product.price.toLocaleString()}
                  </TableCell>

                  <TableCell align="right">
                    {product.stock}
                  </TableCell>

                  <TableCell align="right">
                    <Tooltip title="Edit product">
                      <IconButton
                        onClick={() => onEdit(product)}
                      >
                        <EditOutlinedIcon />
                      </IconButton>
                    </Tooltip>

                    <Tooltip title="Delete product">
                      <IconButton
                        color="error"
                        onClick={() =>
                          onDelete(product)
                        }
                      >
                        <DeleteIcon />
                      </IconButton>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              ))}
          </TableBody>
        </Table>
      </TableContainer>

      <TablePagination
        component="div"
        count={total}
        page={page - 1}
        rowsPerPage={limit}
        rowsPerPageOptions={[10, 25, 50]}
        onPageChange={(_, newPage) => {
          onPageChange(newPage + 1);
        }}
        onRowsPerPageChange={(event) => {
          onLimitChange(Number(event.target.value));
        }}
      />
    </Paper>
  );
}
