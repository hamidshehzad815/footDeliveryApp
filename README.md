# Food Delivery MERN Stack Application

A full-stack food delivery web application built with MongoDB, Express.js, React, and Node.js.

## Features

- **User Authentication**: Register, login, and logout functionality with JWT tokens
- **User Profile Management**: View and update user profile information
- **Food Browsing**: Browse food items with search, filtering, and sorting capabilities
- **Shopping Cart**: Add items to cart, update quantities, and manage orders
- **Checkout Process**: Complete order with delivery address and payment details
- **Order Management**: View order history and track order status
- **Payment Simulation**: Collect payment details and simulate payment processing

## Technologies Used

### Backend

- Node.js
- Express.js
- MongoDB with Mongoose
- JWT for authentication
- bcryptjs for password hashing
- express-validator for input validation

### Frontend

- React (TypeScript)
- React Router for navigation
- Context API for state management
- Axios for API calls
- CSS3 for styling

## Prerequisites

- Node.js (v14 or higher)
- MongoDB (running locally on port 27017)
- npm or yarn package manager

## Installation & Setup

### 1. Clone the repository

```bash
git clone <repository-url>
cd foodDelivery
```

### 2. Backend Setup

```bash
cd backend
npm install
```

### 3. Frontend Setup

```bash
cd ../frontend
npm install
```

### 4. Environment Configuration

Create a `.env` file in the backend directory:

```
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/foodDelivery
JWT_SECRET=your_jwt_secret_key_here_make_it_long_and_secure
```

### 5. Database Setup

Make sure MongoDB is running on your system, then seed the database with sample data:

```bash
cd backend
npm run seed
```

## Running the Application

### Start the Backend Server

```bash
cd backend
npm run dev
```

The backend server will run on http://localhost:5000

### Start the Frontend Development Server

```bash
cd frontend
npm start
```

The frontend will run on http://localhost:3000

## API Endpoints

### Authentication

- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user
- `POST /api/auth/logout` - Logout user

### Users

- `GET /api/users/profile` - Get user profile
- `PUT /api/users/profile` - Update user profile
- `GET /api/users/orders` - Get user's order history

### Foods

- `GET /api/foods` - Get all food items (with pagination and filters)
- `GET /api/foods/:id` - Get single food item
- `GET /api/foods/categories/list` - Get all categories

### Orders

- `POST /api/orders` - Create new order
- `GET /api/orders` - Get user's orders
- `GET /api/orders/:id` - Get specific order

### Payments

- `POST /api/payments/process` - Process payment for order

## Project Structure

```
foodDelivery/
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── middleware/
│   │   └── auth.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Food.js
│   │   ├── Order.js
│   │   └── Payment.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── users.js
│   │   ├── foods.js
│   │   ├── orders.js
│   │   └── payments.js
│   ├── .env
│   ├── package.json
│   ├── seedData.js
│   └── server.js
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Cart.js
│   │   │   ├── Checkout.js
│   │   │   ├── Food.js
│   │   │   ├── Header.tsx
│   │   │   ├── Footer.tsx
│   │   │   ├── OrderSuccess.js
│   │   │   ├── PrivateRoute.tsx
│   │   │   └── Profile.js
│   │   ├── contexts/
│   │   │   ├── AuthContext.tsx
│   │   │   └── CartContext.tsx
│   │   ├── pages/
│   │   │   ├── Home.tsx
│   │   │   ├── Login.tsx
│   │   │   └── Register.tsx
│   │   ├── services/
│   │   │   └── api.ts
│   │   ├── App.tsx
│   │   └── index.tsx
│   └── package.json
└── README.md
```

## Features Overview

### User Authentication

- Users can register with email and password
- Login with JWT token-based authentication
- Protected routes for authenticated users only

### Food Browsing

- Browse food items with categories (pizza, burger, pasta, etc.)
- Search functionality by food name or description
- Filter by vegetarian options
- Sort by price, name, or rating
- Pagination for large food lists

### Shopping Cart

- Add items to cart with quantity selection
- Update item quantities or remove items
- Real-time cart total calculation
- Persistent cart state across sessions

### Checkout Process

- Enter delivery address
- Add payment card details (simulation only)
- Order summary with itemized costs
- Order confirmation and tracking

### Order Management

- View order history in user profile
- Track order status (pending, confirmed, preparing, etc.)
- View detailed order information

### Payment Simulation

- Collect credit card information
- Store payment details securely
- Simulate payment processing
- Generate transaction IDs

## Database Schema

### Users

- Personal information (name, email, phone)
- Address details
- Encrypted passwords
- Registration timestamps

### Foods

- Name, description, price
- Category and dietary information
- Ingredients and preparation time
- Availability status and ratings

### Orders

- User reference and order items
- Delivery address and total amount
- Order status and payment information
- Timestamps and estimated delivery

### Payments

- Order reference and payment method
- Card details (stored for simulation)
- Transaction status and IDs
- Processing timestamps

## Security Features

- Password hashing with bcryptjs
- JWT token authentication
- Input validation and sanitization
- Protected API routes
- CORS configuration

## Future Enhancements

- Real payment gateway integration
- Email notifications
- Order tracking with real-time updates
- Restaurant management dashboard
- Reviews and ratings system
- Delivery driver tracking
- Push notifications

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.
