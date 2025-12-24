# Snickers Marketplace

A trusted online marketplace for authentic sneakers with comprehensive quality checks, order tracking, price comparison, and streamlined returns/refunds.

## Features

### Core Features
- ✅ **User Authentication** - Separate roles for buyers and sellers
- ✅ **Product Listings** - Detailed sneaker listings with images, pricing, and specifications
- ✅ **Order Management** - Complete order placement and tracking system
- ✅ **10-Point Quality Check** - Rigorous authentication process for every sneaker
- ✅ **Price Comparison** - Compare prices across verified sellers
- ✅ **Returns & Refunds** - Streamlined refund request and processing system
- ✅ **Real-Time Tracking** - Track orders from placement to delivery

### Tech Stack

**Frontend:**
- Next.js 14 (React)
- TypeScript
- Tailwind CSS
- React Toastify

**Backend:**
- Node.js + Express
- MongoDB (Mongoose)
- JWT Authentication
- Razorpay Integration (ready)

## Getting Started

### Prerequisites
- Node.js 18+ 
- MongoDB (local or MongoDB Atlas)
- npm or yarn

### Installation

1. **Clone the repository**
```bash
cd Snickers
```

2. **Install dependencies**
```bash
npm run install-all
```

3. **Set up environment variables**

Create `backend/.env`:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/snickers_marketplace
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRE=7d
RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret
NODE_ENV=development
```

Create `frontend/.env.local`:
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

4. **Start MongoDB**
```bash
# If using local MongoDB
mongod
```

5. **Seed sample products (optional but recommended)**
```bash
cd backend
npm run seed
```
This will create a demo seller account and add 8 sample sneaker products to your database.

6. **Run the application**

Development mode (runs both frontend and backend):
```bash
npm run dev
```

Or run separately:
```bash
# Backend only
npm run server

# Frontend only (in another terminal)
npm run client
```

7. **Access the application**
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

## Project Structure

```
Snickers/
├── backend/
│   ├── models/          # MongoDB models
│   ├── routes/          # API routes
│   ├── middleware/      # Auth middleware
│   └── server.js        # Express server
├── frontend/
│   ├── app/             # Next.js app directory
│   ├── components/      # React components
│   ├── context/         # React context (Auth)
│   └── lib/             # API utilities
└── package.json         # Root package.json
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Products
- `GET /api/products` - Get all products (with filters)
- `GET /api/products/:id` - Get single product
- `GET /api/products/compare` - Compare prices
- `POST /api/products` - Create product (Seller)
- `PUT /api/products/:id` - Update product
- `DELETE /api/products/:id` - Delete product

### Orders
- `POST /api/orders` - Create order
- `GET /api/orders` - Get user's orders
- `GET /api/orders/:id` - Get order details
- `PUT /api/orders/:id/status` - Update order status
- `PUT /api/orders/:id/payment` - Update payment status

### Quality Check
- `POST /api/qc/:orderId` - Create QC report (Admin)
- `GET /api/qc/:orderId` - Get QC report
- `GET /api/qc/checklist` - Get QC checklist

### Refunds
- `POST /api/refunds` - Request refund
- `GET /api/refunds` - Get refunds
- `GET /api/refunds/:id` - Get refund details
- `PUT /api/refunds/:id/approve` - Approve refund (Admin)
- `PUT /api/refunds/:id/reject` - Reject refund (Admin)

## 10-Point Quality Check

Every sneaker goes through these checks:
1. Box Authenticity
2. Shoe Tag & Labeling
3. Stitching Quality
4. Material Quality
5. Logo & Branding
6. Sole & Outsole
7. Size Tag Verification
8. Colorway Accuracy
9. Overall Construction
10. Packaging & Accessories

Products must score 8/10 or higher to pass QC.

## User Roles

- **Buyer**: Browse, purchase, track orders, request refunds
- **Seller**: List products, manage orders, view sales
- **Admin**: Manage QC, approve/reject refunds, full access

## Order Status Flow

1. `pending` - Order placed
2. `confirmed` - Payment received
3. `qc_in_progress` - Quality check started
4. `qc_passed` / `qc_failed` - QC result
5. `processing` - Order being prepared
6. `shipped` - Order shipped
7. `in_transit` - In delivery
8. `out_for_delivery` - Out for delivery
9. `delivered` - Delivered
10. `returned` - Returned/Refunded

## Future Enhancements

- [ ] Image upload (currently using URLs)
- [ ] Payment gateway integration (Razorpay/Stripe)
- [ ] Email notifications
- [ ] Advanced search with filters
- [ ] Seller dashboard
- [ ] Admin panel
- [ ] Review and rating system
- [ ] Wishlist functionality
- [ ] Real-time chat support

## License

ISC

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

