import {
  Navigate,
  Route,
  Routes,
} from 'react-router-dom';

import { ProductsPage } from '../features/products/pages/ProductsPage';

export function AppRoutes() {
  return (
    <Routes>
      <Route
        path="/"
        element={<Navigate to="/products" replace />}
      />

      <Route
        path="/products"
        element={<ProductsPage />}
      />

      <Route
        path="*"
        element={<Navigate to="/products" replace />}
      />
    </Routes>
  );
}
