# ShopVerse

A full-stack e-commerce web application built with the MERN stack (MongoDB, Express, React, Node.js).

## Features

- Product catalog with search, sort, and category filtering
- Product detail pages with ratings and reviews
- Shopping cart
- User authentication (Sign In / Register) with JWT
- Multi-step checkout wizard (Shipping → Payment → Place Order)
- Order history and order detail pages
- Admin dashboard to manage products and orders
- Image uploads (local server + AWS S3)
- Wishlist (localStorage)
- Recently Viewed products (localStorage)

## Tech Stack

- **Frontend:** React, Redux, React Router, Axios
- **Backend:** Node.js, Express.js
- **Database:** MongoDB, Mongoose
- **Auth:** JSON Web Tokens (JWT)
- **Dev Tools:** Babel, ESLint, Nodemon

## Run Locally

### 1. Install MongoDB

Download from: https://docs.mongodb.com/manual/administration/install-community/

### 2. Run Backend

```bash
npm install
npm start
```

### 3. Run Frontend

Open a new terminal:

```bash
cd frontend
npm install
npm start
```

### 4. Seed Products & Create Admin

Visit these URLs once after starting the backend:

- Create admin: http://localhost:5000/api/users/createadmin
- Seed products: http://localhost:5000/api/products/seed

### 5. Login as Admin

- Go to: http://localhost:3000/signin
- Email: `admin@example.com`
- Password: `1234`

## Project Structure

```
node-react-ecommerce/
├── backend/
│   ├── models/        # Mongoose schemas (User, Product, Order)
│   ├── routes/        # Express API routes
│   ├── config.js      # Environment config
│   ├── util.js        # JWT helpers
│   └── server.js      # Express app entry point
├── frontend/
│   ├── public/
│   └── src/
│       ├── actions/   # Redux actions
│       ├── components/# Reusable components
│       ├── constants/ # Redux constants
│       ├── reducers/  # Redux reducers
│       ├── screens/   # Page components
│       ├── App.js
│       └── store.js
└── uploads/           # Local image uploads
```
