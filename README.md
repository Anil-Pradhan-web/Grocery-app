# 🛒 FreshCart - Grocery Delivery App

A full-stack grocery delivery application built with Django REST Framework and React.

## 📋 Features

### Backend (Django REST Framework)
- ✅ User authentication with JWT
- ✅ Product catalog with categories
- ✅ Shopping cart management
- ✅ Order processing
- ✅ Payment integration (Razorpay Integrated)
- ✅ Admin panel for management
- ✅ RESTful API with Swagger documentation

### Frontend (React + Vite)
- ✅ Modern, responsive UI
- ✅ Product browsing with categories
- ✅ Shopping cart functionality
- ✅ User authentication (Login/Register)
- ✅ Order management
- ✅ Profile management
- ✅ Beautiful animations and hover effects

## 🚀 Quick Start

### Prerequisites
- Python 3.8+
- Node.js 16+
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   cd grocery-app
   ```

2. **Start Both Servers**
   
   Simply double-click: `start-all.bat`
   
   OR manually:

   **Backend:**
   ```bash
   cd backend
   python manage.py runserver
   ```

   **Frontend:**
   ```bash
   cd frontend
   npm run dev
   ```

## 🌐 Access URLs

| Service | URL | Description |
|---------|-----|-------------|
| **Frontend** | http://localhost:3000 | Main application |
| **Backend API** | http://127.0.0.1:8000/api | REST API endpoints |
| **Admin Panel** | http://127.0.0.1:8000/admin | Django admin |
| **API Docs** | http://127.0.0.1:8000/api/docs | Swagger documentation |

## 🔐 Login Credentials

### Admin Account
- **Email:** `admin@grocery.com`
- **Password:** `admin123`

### Test Customer Account
- **Email:** `anilpradhan9644@gmail.com`
- **Password:** `anil123`

### Additional Test Accounts
- **Email:** `customer@test.com` / **Password:** `test123`
- **Email:** `user2@test.com` / **Password:** `test123`

## 📦 Database

- **Type:** SQLite3 (local file-based)
- **Location:** `backend/db.sqlite3`
- **Products:** 32+ items across 6 categories
- **Categories:**
  - 🥗 Fruits & Vegetables (7 products)
  - 🥛 Dairy & Breakfast (7 products)
  - 🍪 Bakery & Snacks (4 products)
  - 🥤 Beverages (5 products)
  - 🌾 Staples (4 products)
  - 🧴 Personal Care (3 products)

## 🛠️ Tech Stack

### Backend
- Django 4.2.7
- Django REST Framework 3.14.0
- djangorestframework-simplejwt (JWT authentication)
- drf-yasg (API documentation)
- Pillow (image handling)
- SQLite3 (database)

### Frontend
- React 18.2.0
- Vite 5.0.8
- React Router DOM 6.20.0
- Axios 1.6.2
- Zustand 4.4.7 (state management)
- Lucide React (icons)
- Framer Motion 10.16.16 (animations)
- React Hot Toast 2.4.1 (notifications)

## 📁 Project Structure

```
grocery-app/
├── backend/
│   ├── apps/
│   │   ├── cart/          # Shopping cart
│   │   ├── delivery/      # Delivery management
│   │   ├── orders/        # Order processing
│   │   ├── payments/      # Payment integration
│   │   ├── products/      # Product catalog
│   │   └── users/         # User management
│   ├── config/            # Django settings
│   ├── media/             # Uploaded files
│   └── manage.py
│
├── frontend/
│   ├── src/
│   │   ├── components/    # Reusable components
│   │   ├── pages/         # Page components
│   │   ├── store/         # Zustand stores
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
│
├── start-all.bat          # Start both servers
├── start-backend.bat      # Start backend only
└── start-frontend.bat     # Start frontend only
```

## 🎨 Features Breakdown

### Home Page
- Hero section with call-to-action
- Shop by Category (dynamic from backend)
- Why Choose Us section
- Call-to-action section

### Products Page
- Product grid with images
- Category filtering
- Search functionality
- Add to cart

### Cart Page
- View cart items
- Update quantities
- Remove items
- Proceed to checkout

### Checkout Page
- Address management
- Order summary
- Payment integration

### Orders Page
- View order history
- Order details
- Order status tracking

### Profile Page
- User information
- Address management
- Order history

## 🔧 Management Commands

### Populate Database with Sample Data
```bash
cd backend
python manage.py populate_full_data
```

### Create Superuser
```bash
python manage.py createsuperuser
```

### Update Product Images
```bash
python manage.py update_product_images
```

## 🌟 API Endpoints

### Authentication
- `POST /api/users/register/` - Register new user
- `POST /api/users/login/` - Login user
- `GET /api/users/profile/` - Get user profile

### Products
- `GET /api/products/` - List all products
- `GET /api/products/{id}/` - Get product details
- `GET /api/products/categories/` - List categories

### Cart
- `GET /api/cart/` - Get user cart
- `POST /api/cart/items/` - Add item to cart
- `PUT /api/cart/items/{id}/` - Update cart item
- `DELETE /api/cart/items/{id}/` - Remove from cart

### Orders
- `GET /api/orders/` - List user orders
- `POST /api/orders/` - Create new order
- `GET /api/orders/{id}/` - Get order details

## 📝 Notes

- This is a local development setup using SQLite
- No deployment configuration included (Docker files removed)
- Celery and Redis dependencies removed (not needed for local dev)
- All product images are AI-generated
- Payment integration is configured but requires Razorpay API keys

## 🤝 Support

For issues or questions, please check the code comments or Django admin panel.

## 📄 License

This project is for educational purposes.

---

**Built with ❤️ using Django and React**
