# 🛒 E-Commerce API

Production-ready e-commerce backend with MongoDB, Stripe payments, and Redis caching.

## ✨ Features

✅ **Product Management** - CRUD operations with caching
✅ **Order Management** - Create and track orders
✅ **Redis Caching** - 1-hour product cache for performance
✅ **MongoDB** - Scalable document storage
✅ **Stripe Integration** - Payment processing ready
✅ **RESTful API** - Clean, documented endpoints

## 🛠 Tech Stack

- Node.js + Express
- MongoDB + Mongoose
- Redis (Caching)
- Stripe API

## 🚀 Getting Started

```bash
npm install
npm run dev
```

## 📡 API Endpoints

### Products
- `GET /api/products` - List all products (cached)
- `GET /api/products/:id` - Get product by ID
- `POST /api/products` - Create product

### Orders
- `POST /api/orders` - Create order
- `GET /api/orders/:userId` - Get user orders

## 💾 Environment Variables

```
MONGODB_URI=mongodb://localhost:27017/ecommerce
REDIS_HOST=localhost
REDIS_PORT=6379
STRIPE_SECRET_KEY=sk_test_xxx
PORT=5000
```

## 👨‍💻 Author
Karan Brahmaxatriya
