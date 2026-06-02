import express from 'express';
import Product from '../models/productModel';
import { isAuth, isAdmin } from '../util';

const router = express.Router();

const sampleProducts = [
  // ── Shirts (4) ──────────────────────────────────────────────────────
  { name: 'Classic White Shirt',      price: 49,  image: '/images/p1.jpg', brand: 'ShopVerse', category: 'Shirts',     countInStock: 20, description: 'A clean classic white shirt for everyday wear.',            rating: 4.5, numReviews: 12, reviews: [] },
  { name: 'Slim Fit Denim Shirt',     price: 59,  image: '/images/p2.jpg', brand: 'ShopVerse', category: 'Shirts',     countInStock: 15, description: 'Modern slim-fit denim shirt, great for casual outings.',    rating: 4.2, numReviews: 8,  reviews: [] },
  { name: 'Striped Casual Shirt',     price: 39,  image: '/images/p3.jpg', brand: 'ShopVerse', category: 'Shirts',     countInStock: 30, description: 'Light striped shirt perfect for summer.',                   rating: 3.5, numReviews: 5,  reviews: [] },
  { name: 'Oxford Button-Down Shirt', price: 74,  image: '/images/p1.jpg', brand: 'ShopVerse', category: 'Shirts',     countInStock: 2,  description: 'Premium Oxford button-down for smart-casual wear.',         rating: 4.8, numReviews: 22, reviews: [] },

  // ── Pants (4) ───────────────────────────────────────────────────────
  { name: 'Slim Chino Pants',         price: 69,  image: '/images/d1.jpg', brand: 'ShopVerse', category: 'Pants',      countInStock: 18, description: 'Versatile slim chino pants for any occasion.',             rating: 4.7, numReviews: 20, reviews: [] },
  { name: 'Relaxed Fit Joggers',      price: 55,  image: '/images/d2.jpg', brand: 'ShopVerse', category: 'Pants',      countInStock: 25, description: 'Comfortable relaxed jogger pants for home and gym.',       rating: 4.3, numReviews: 15, reviews: [] },
  { name: 'Classic Black Trousers',   price: 79,  image: '/images/d3.jpg', brand: 'ShopVerse', category: 'Pants',      countInStock: 10, description: 'Elegant black trousers for formal settings.',              rating: 4.6, numReviews: 18, reviews: [] },
  { name: 'Cargo Utility Pants',      price: 65,  image: '/images/d1.jpg', brand: 'ShopVerse', category: 'Pants',      countInStock: 3,  description: 'Rugged cargo pants with multiple pockets.',                rating: 3.6, numReviews: 9,  reviews: [] },

  // ── Jackets (4) ─────────────────────────────────────────────────────
  { name: 'Classic Denim Jacket',     price: 89,  image: '/images/d2.jpg', brand: 'ShopVerse', category: 'Jackets',    countInStock: 12, description: 'Timeless denim jacket for all seasons.',                   rating: 4.6, numReviews: 30, reviews: [] },
  { name: 'Puffer Winter Jacket',     price: 129, image: '/images/d3.jpg', brand: 'ShopVerse', category: 'Jackets',    countInStock: 8,  description: 'Warm puffer jacket for cold winters.',                     rating: 4.9, numReviews: 45, reviews: [] },
  { name: 'Lightweight Bomber',       price: 95,  image: '/images/p2.jpg', brand: 'ShopVerse', category: 'Jackets',    countInStock: 2,  description: 'Stylish lightweight bomber jacket for spring.',            rating: 3.4, numReviews: 7,  reviews: [] },
  { name: 'Leather Biker Jacket',     price: 149, image: '/images/p3.jpg', brand: 'ShopVerse', category: 'Jackets',    countInStock: 5,  description: 'Premium faux-leather biker jacket.',                       rating: 4.7, numReviews: 55, reviews: [] },

  // ── Hoodies (4) ─────────────────────────────────────────────────────
  { name: 'Basic Pullover Hoodie',    price: 45,  image: '/images/p1.jpg', brand: 'ShopVerse', category: 'Hoodies',    countInStock: 50, description: 'Soft everyday pullover hoodie in multiple colors.',        rating: 4.4, numReviews: 60, reviews: [] },
  { name: 'Zip-Up Tech Hoodie',       price: 68,  image: '/images/p2.jpg', brand: 'ShopVerse', category: 'Hoodies',    countInStock: 20, description: 'Performance zip-up hoodie with moisture-wicking fabric.',  rating: 4.1, numReviews: 14, reviews: [] },
  { name: 'Oversized Graphic Hoodie', price: 55,  image: '/images/p3.jpg', brand: 'ShopVerse', category: 'Hoodies',    countInStock: 35, description: 'Trendy oversized hoodie with bold graphic print.',         rating: 3.7, numReviews: 11, reviews: [] },
  { name: 'Premium Fleece Hoodie',    price: 85,  image: '/images/d1.jpg', brand: 'ShopVerse', category: 'Hoodies',    countInStock: 3,  description: 'Ultra-soft premium fleece hoodie for cold days.',          rating: 4.8, numReviews: 33, reviews: [] },

  // ── Accessories (4) ─────────────────────────────────────────────────
  { name: 'Classic Leather Belt',     price: 29,  image: '/images/d2.jpg', brand: 'ShopVerse', category: 'Accessories',countInStock: 40, description: 'Genuine leather belt with silver buckle.',                 rating: 4.3, numReviews: 25, reviews: [] },
  { name: 'Wool Beanie Hat',          price: 19,  image: '/images/d3.jpg', brand: 'ShopVerse', category: 'Accessories',countInStock: 60, description: 'Soft wool beanie to keep you warm in winter.',             rating: 4.5, numReviews: 40, reviews: [] },
  { name: 'Canvas Tote Bag',          price: 35,  image: '/images/p1.jpg', brand: 'ShopVerse', category: 'Accessories',countInStock: 25, description: 'Eco-friendly canvas tote bag for everyday use.',           rating: 3.3, numReviews: 6,  reviews: [] },
  { name: 'Woven Scarf',              price: 42,  image: '/images/p2.jpg', brand: 'ShopVerse', category: 'Accessories',countInStock: 2,  description: 'Soft woven scarf in a versatile neutral color.',           rating: 4.6, numReviews: 19, reviews: [] },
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
