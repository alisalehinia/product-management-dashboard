import cors from 'cors';
import express from 'express';
import { randomUUID } from 'node:crypto';
import { products, type ServerProduct } from './data/products';

const app = express();
const PORT = 4000;

app.use(cors());
app.use(express.json());

const wait = (ms: number) =>
  new Promise((resolve) => setTimeout(resolve, ms));

const normalize = (value: unknown) =>
  String(value ?? '').trim().toLowerCase();

app.get('/api/products', async (req, res) => {
  await wait(500);

  const page = Math.max(Number(req.query.page) || 1, 1);
  const limit = Math.min(
    Math.max(Number(req.query.limit) || 10, 1),
    100,
  );

  const search = normalize(req.query.search);
  const status = normalize(req.query.status);
  const category = normalize(req.query.category);

  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      !search ||
      product.name.toLowerCase().includes(search) ||
      product.sku.toLowerCase().includes(search);

    const matchesStatus =
      !status || product.status.toLowerCase() === status;

    const matchesCategory =
      !category || product.category.toLowerCase() === category;

    return matchesSearch && matchesStatus && matchesCategory;
  });

  const start = (page - 1) * limit;
  const items = filteredProducts.slice(start, start + limit);

  res.json({
    items,
    total: filteredProducts.length,
    page,
    limit,
    totalPages: Math.ceil(filteredProducts.length / limit),
  });
});

app.get('/api/products/check-sku', async (req, res) => {
  await wait(700);

  const sku = normalize(req.query.sku);
  const excludeId = String(req.query.excludeId ?? '');

  const exists = products.some(
    (product) =>
      normalize(product.sku) === sku && product.id !== excludeId,
  );

  res.json({
    sku,
    available: !exists,
  });
});

app.post('/api/products', async (req, res) => {
  await wait(700);

  const duplicatedSku = products.some(
    (product) => normalize(product.sku) === normalize(req.body.sku),
  );

  if (duplicatedSku) {
    return res.status(409).json({
      message: 'SKU already exists.',
    });
  }

  const now = new Date().toISOString();

  const product: ServerProduct = {
    ...req.body,
    id: randomUUID(),
    sku: String(req.body.sku).trim().toUpperCase(),
    createdAt: now,
    updatedAt: now,
  };

  products.unshift(product);

  res.status(201).json(product);
});

app.put('/api/products/:id', async (req, res) => {
  await wait(700);

  // برای تست Rollback می‌توانی این مقدار را موقتاً افزایش بدهی.
  const shouldFail = Math.random() < 0.1;

  if (shouldFail) {
    return res.status(500).json({
      message: 'Simulated update failure.',
    });
  }

  const productIndex = products.findIndex(
    (product) => product.id === req.params.id,
  );

  if (productIndex === -1) {
    return res.status(404).json({
      message: 'Product not found.',
    });
  }

  const duplicatedSku = products.some(
    (product) =>
      normalize(product.sku) === normalize(req.body.sku) &&
      product.id !== req.params.id,
  );

  if (duplicatedSku) {
    return res.status(409).json({
      message: 'SKU already exists.',
    });
  }

  products[productIndex] = {
    ...products[productIndex],
    ...req.body,
    id: products[productIndex].id,
    sku: String(req.body.sku).trim().toUpperCase(),
    updatedAt: new Date().toISOString(),
  };

  res.json(products[productIndex]);
});

app.delete('/api/products/:id', async (req, res) => {
  await wait(700);

  const shouldFail = Math.random() < 0.1;

  if (shouldFail) {
    return res.status(500).json({
      message: 'Simulated delete failure.',
    });
  }

  const productIndex = products.findIndex(
    (product) => product.id === req.params.id,
  );

  if (productIndex === -1) {
    return res.status(404).json({
      message: 'Product not found.',
    });
  }

  const [deletedProduct] = products.splice(productIndex, 1);

  res.json(deletedProduct);
});

app.listen(PORT, () => {
  console.log(`Mock API running at http://localhost:${PORT}`);
});
