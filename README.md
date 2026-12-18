# 💎 Luxe Jewels – Luxury Jewellery E-Commerce Website

A modern, full-stack luxury jewellery e-commerce website built to provide customers with a premium online shopping experience.

## 🌟 Project Overview

Luxe Jewels is a full-stack jewellery shopping platform where users can explore jewellery collections, create accounts, add products to their cart, manage wishlists, and place orders.

The project uses React for the frontend and Node.js with Express.js for the backend. It supports SQLite and PostgreSQL databases.

## ✨ Features

### 👤 User Authentication
- User Registration and Login
- Secure Password Hashing
- Protected Routes
- User Profile Management

### 🛍️ Shopping Experience
- Browse Jewellery Products
- Product Categories
- Product Details
- Product Search and Filtering
- Product Quick View
- Shopping Cart Management
- Wishlist Management

### 📦 Order Management
- Checkout System
- Customer Shipping Details
- Order Placement
- Order History
- Order Status Management

### ⚙️ Admin Features
- Admin Dashboard
- Product Management
- Category Management
- Order Management

### 📩 Additional Features
- Contact Form
- Newsletter Subscription
- Responsive User Interface

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| React.js | Frontend |
| Vite | Development & Build Tool |
| JavaScript | Programming Language |
| CSS3 | Styling |
| Node.js | Backend Runtime |
| Express.js | Backend Framework |
| SQLite | Local Database |
| PostgreSQL | Database Support |
| JWT | Authentication |
| bcrypt | Password Hashing |
| Git & GitHub | Version Control |

## 📁 Project Structure

```text
Luxe-Jewels-Ecommerce-Website/
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── routes/
│   ├── utils/
│   ├── server.js
│   └── package.json
│
├── my_web/
│   ├── public/
│   ├── src/
│   │   ├── Component/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   └── App.jsx
│   └── package.json
│
├── package.json
├── start-dev.cjs
└── .gitignore
```

## 🚀 Installation & Setup

### 1. Clone the Repository

```bash
git clone https://github.com/pj30080/Luxe-Jewels-Ecommerce-Website.git
```

### 2. Open Project Folder

```bash
cd Luxe-Jewels-Ecommerce-Website
```

### 3. Install Root Dependencies

```bash
npm install
```

### 4. Install Backend Dependencies

```bash
cd backend
npm install
```

### 5. Configure Environment Variables

Create a `.env` file inside the backend folder using `.env.example` as a reference.

Add the required database and authentication configuration.

### 6. Install Frontend Dependencies

```bash
cd ../my_web
npm install
```

### 7. Start the Project

Return to the root directory and run:

```bash
cd ..
npm run dev
```

**Note:** Configure the required environment variables and database connection before running the application.

## 🔐 Security

- Passwords are stored using password hashing.
- JWT-based authentication.
- Environment variables are used for sensitive configuration.
- Private credentials and local database files should not be committed to GitHub.

## 🔮 Future Improvements

- Online Payment Gateway Integration
- Product Reviews and Ratings
- Advanced Product Recommendations
- Email Notifications
- Order Tracking
- Cloud Database Deployment

## 👩‍💻 Developer

**Jyoti Sharma**

- GitHub: [@pj30080](https://github.com/pj30080)

---

⭐ If you like this project, consider giving it a star!

**Made with ❤️ by Jyoti Sharma**
