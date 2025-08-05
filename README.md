# Modern SaaS Application with Stripe Payments

A full-stack SaaS application built with Python (FastAPI) backend and TypeScript/React frontend, featuring complete Stripe payment integration.

## Features

- 🔐 JWT Authentication
- 💳 Stripe Payment Integration
- 📊 User Dashboard
- 🎨 Modern UI with Tailwind CSS
- 🚀 Fast API with FastAPI
- 📱 Responsive Design
- 🔒 Secure API endpoints
- 📝 User management
- 💰 Subscription management
- 🧾 Billing dashboard

## Tech Stack

### Backend
- **Python 3.11+**
- **FastAPI** - Modern, fast web framework
- **SQLAlchemy** - SQL toolkit and ORM
- **Pydantic** - Data validation
- **JWT** - Authentication
- **Stripe** - Payment processing
- **SQLite** - Database (dev) / PostgreSQL (prod)

### Frontend
- **TypeScript** - Type-safe JavaScript
- **React 18** - UI library
- **Vite** - Build tool
- **Tailwind CSS** - Utility-first CSS framework
- **Axios** - HTTP client
- **React Router** - Client-side routing
- **Stripe.js** - Payment processing

## Project Structure

```
sas/
├── backend/                 # Python FastAPI backend
│   ├── app/
│   │   ├── api/            # API routes
│   │   │   └── routes/     # Route handlers
│   │   ├── core/           # Core configurations
│   │   ├── models/         # Database models
│   │   ├── schemas/        # Pydantic schemas
│   │   └── services/       # Business logic (Stripe)
│   ├── requirements.txt    # Python dependencies
│   └── main.py            # FastAPI application entry
├── frontend/               # React TypeScript frontend
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── pages/         # Page components
│   │   ├── hooks/         # Custom hooks
│   │   ├── services/      # API services
│   │   └── types/         # TypeScript types
│   ├── package.json       # Node.js dependencies
│   └── vite.config.ts     # Vite configuration
└── README.md              # This file
```

## Payment Features

### Stripe Integration
- **Subscription Management** - Create, update, and cancel subscriptions
- **Checkout Sessions** - Secure payment processing
- **Webhook Handling** - Real-time subscription updates
- **Payment Methods** - Store and manage customer payment methods
- **Billing Dashboard** - Complete billing management interface

### Subscription Plans
- **Free Plan** - Basic features for all users
- **Basic Plan** - Enhanced features for small teams
- **Pro Plan** - Advanced features for growing businesses
- **Enterprise Plan** - Custom solutions for large organizations

## Quick Start

### Prerequisites
1. **Stripe Account** - Sign up at [stripe.com](https://stripe.com)
2. **Python 3.11+** - For backend development
3. **Node.js 18+** - For frontend development

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Create a virtual environment:
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

4. Configure Stripe:
   - Get your API keys from the [Stripe Dashboard](https://dashboard.stripe.com/apikeys)
   - Update the `.env` file with your Stripe keys
   - Create subscription products and prices in Stripe Dashboard

5. Run the development server:
   ```bash
   uvicorn main:app --reload
   ```

The API will be available at `http://localhost:8000`
API documentation at `http://localhost:8000/docs`

### Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure Stripe:
   - Update the `.env` file with your Stripe publishable key

4. Start the development server:
   ```bash
   npm run dev
   ```

The frontend will be available at `http://localhost:5173`

## Stripe Configuration

### 1. Create Products and Prices
In your Stripe Dashboard:
1. Go to **Products** → **Add Product**
2. Create products for each subscription tier (Basic, Pro, Enterprise)
3. Add recurring prices for each product
4. Note the Price IDs for configuration

### 2. Set Up Webhooks
1. Go to **Developers** → **Webhooks**
2. Add endpoint: `http://localhost:8000/api/payments/webhook`
3. Select events:
   - `checkout.session.completed`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
4. Copy the webhook secret to your `.env` file

### 3. Environment Variables

#### Backend (.env)
```
DATABASE_URL=sqlite:///./app.db
SECRET_KEY=your-secret-key-here
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret
```

#### Frontend (.env)
```
VITE_API_URL=http://localhost:8000
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user

### Payments
- `GET /api/payments/plans` - Get available subscription plans
- `POST /api/payments/create-checkout-session` - Create Stripe checkout session
- `GET /api/payments/subscription` - Get subscription status
- `POST /api/payments/cancel-subscription` - Cancel subscription
- `POST /api/payments/reactivate-subscription` - Reactivate subscription
- `GET /api/payments/payment-methods` - Get payment methods
- `POST /api/payments/webhook` - Stripe webhook handler

### Users & Dashboard
- `GET /api/users/` - Get all users (admin)
- `GET /api/dashboard/stats` - Get dashboard statistics
- `GET /api/dashboard/profile` - Get user profile

## Frontend Pages

- **Login** - User authentication
- **Register** - User registration
- **Dashboard** - Main application dashboard
- **Pricing** - Subscription plans and checkout
- **Billing** - Subscription and payment management
- **Profile** - User profile and settings

## Development

### Backend Development
- API endpoints are in `backend/app/api/routes/`
- Database models in `backend/app/models/`
- Stripe service in `backend/app/services/stripe_service.py`

### Frontend Development
- Components in `frontend/src/components/`
- Pages in `frontend/src/pages/`
- API services in `frontend/src/services/`

## Testing Stripe Integration

### Test Cards
Use these test card numbers in Stripe test mode:
- **Success**: `4242 4242 4242 4242`
- **Decline**: `4000 0000 0000 0002`
- **Requires Authentication**: `4000 0025 0000 3155`

### Test Mode
- All Stripe operations use test mode by default
- No real charges will be made
- Test webhooks can be triggered from the Stripe Dashboard

## Deployment

### Backend Deployment
- Use Gunicorn for production
- Set up PostgreSQL for production database
- Configure production Stripe keys
- Set up production webhook endpoints

### Frontend Deployment
- Build with `npm run build`
- Deploy to Vercel, Netlify, or any static hosting
- Update environment variables for production

## Security Considerations

- Never expose Stripe secret keys in frontend code
- Always verify webhook signatures
- Use HTTPS in production
- Implement proper error handling
- Validate all payment data server-side

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT License - see LICENSE file for details 
