import express from 'express';
import Product from '../models/productModel';
import { isAuth, isAdmin } from '../util';

const router = express.Router();

const sampleProducts = [
  { name: 'Classic White Shirt', price: 49, image: '/images/p1.jpg', brand: 'ShopVerse', category: 'Shirts', countInStock: 20, description: 'A clean classic white shirt for everyday wear.', rating: 4.5, numReviews: 12, reviews: [] },
  { name: 'Slim Fit Denim Shirt', price: 59, image: '/images/p2.jpg', brand: 'ShopVerse', category: 'Shirts', countInStock: 15, description: 'Modern slim-fit denim shirt, great for casual outings.', rating: 4.2, numReviews: 8, reviews: [] },
  { name: 'Striped Casual Shirt', price: 39, image: '/images/p3.jpg', brand: 'ShopVerse', category: 'Shirts', countInStock: 30, description: 'Light striped shirt perfect for summer.', rating: 4.0, numReviews: 5, reviews: [] },
  { name: 'Slim Chino Pants', price: 69, image: '/images/d1.jpg', brand: 'ShopVerse', category: 'Pants', countInStock: 18, description: 'Versatile slim chino pants for any occasion.', rating: 4.7, numReviews: 20, reviews: [] },
  { name: 'Relaxed Fit Joggers', price: 55, image: '/images/d2.jpg', brand: 'ShopVerse', category: 'Pants', countInStock: 25, description: 'Comfortable relaxed jogger pants for home and gym.', rating: 4.3, numReviews: 15, reviews: [] },
  { name: 'Classic Black Trousers', price: 79, image: '/images/d3.jpg', brand: 'ShopVerse', category: 'Pants', countInStock: 10, description: 'Elegant black trousers for formal settings.', rating: 4.6, numReviews: 18, reviews: [] },
];

router.get('/seed', async (req, res) => {
  try {
    await Product.deleteMany({});
    const createdProducts = await Product.insertMany(sampleProducts);
    res.send({ message: `${createdProducts.length} products seeded!`, data: createdProducts });
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
});

router.get('/', async (req, res) => {
  const category = req.query.category ? { category: req.query.category } : {};
  const searchKeyword = req.query.searchKeyword
    ? {
        name: {
          $regex: req.query.searchKeyword,
          $options: 'i',
        },
      }
    : {};
  const sortOrder = req.query.sortOrder
    ? req.query.sortOrder === 'lowest'
      ? { price: 1 }
      : { price: -1 }
    : { _id: -1 };
  const products = await Product.find({ ...category, ...searchKeyword }).sort(
    sortOrder
  );
  res.send(products);
});

router.get('/:id', async (req, res) => {
  const product = await Product.findOne({ _id: req.params.id });
  if (product) {
    res.send(product);
  } else {
    res.status(404).send({ message: 'Product Not Found.' });
  }
});
router.post('/:id/reviews', isAuth, async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (product) {
    const review = {
      name: req.body.name,
      rating: Number(req.body.rating),
      comment: req.body.comment,
    };
    product.reviews.push(review);
    product.numReviews = product.reviews.length;
    product.rating =
      product.reviews.reduce((a, c) => c.rating + a, 0) /
      product.reviews.length;
    const updatedProduct = await product.save();
    res.status(201).send({
      data: updatedProduct.reviews[updatedProduct.reviews.length - 1],
      message: 'Review saved successfully.',
    });
  } else {
    res.status(404).send({ message: 'Product Not Found' });
  }
});
router.put('/:id', isAuth, isAdmin, async (req, res) => {
  const productId = req.params.id;
  const product = await Product.findById(productId);
  if (product) {
    product.name = req.body.name;
    product.price = req.body.price;
    product.image = req.body.image;
    product.brand = req.body.brand;
    product.category = req.body.category;
    product.countInStock = req.body.countInStock;
    product.description = req.body.description;
    const updatedProduct = await product.save();
    if (updatedProduct) {
      return res
        .status(200)
        .send({ message: 'Product Updated', data: updatedProduct });
    }
  }
  return res.status(500).send({ message: ' Error in Updating Product.' });
});

router.delete('/:id', isAuth, isAdmin, async (req, res) => {
  const deletedProduct = await Product.findById(req.params.id);
  if (deletedProduct) {
    await deletedProduct.remove();
    res.send({ message: 'Product Deleted' });
  } else {
    res.send('Error in Deletion.');
  }
});

router.post('/', isAuth, isAdmin, async (req, res) => {
  const product = new Product({
    name: req.body.name,
    price: req.body.price,
    image: req.body.image,
    brand: req.body.brand,
    category: req.body.category,
    countInStock: req.body.countInStock,
    description: req.body.description,
    rating: req.body.rating,
    numReviews: req.body.numReviews,
  });
  const newProduct = await product.save();
  if (newProduct) {
    return res
      .status(201)
      .send({ message: 'New Product Created', data: newProduct });
  }
  return res.status(500).send({ message: ' Error in Creating Product.' });
});

export default router;
