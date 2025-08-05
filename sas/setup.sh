#!/bin/bash

echo "🚀 Setting up SaaS Application with Stripe Payments"
echo "=================================================="

# Create backend environment file
echo "📝 Creating backend environment file..."
cat > backend/.env << EOF
DATABASE_URL=sqlite:///./app.db
SECRET_KEY=your-secret-key-change-in-production
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
ALLOWED_ORIGINS=["http://localhost:5173", "http://localhost:3000"]

# Stripe Configuration
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key_here
STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key_here
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret_here
EOF

# Create frontend environment file
echo "📝 Creating frontend environment file..."
cat > frontend/.env << EOF
VITE_API_URL=http://localhost:8000
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key_here
EOF

echo "✅ Environment files created successfully!"
echo ""
echo "🔧 Stripe Setup Instructions:"
echo "1. Sign up for a Stripe account at https://stripe.com"
echo "2. Get your API keys from the Stripe Dashboard"
echo "3. Update the .env files with your actual Stripe keys"
echo "4. Create subscription products and prices in Stripe Dashboard"
echo "5. Set up webhook endpoints for subscription events"
echo ""
echo "📋 Next steps:"
echo "1. Backend setup:"
echo "   cd backend"
echo "   python -m venv venv"
echo "   source venv/bin/activate  # On Windows: venv\\Scripts\\activate"
echo "   pip install -r requirements.txt"
echo "   uvicorn main:app --reload"
echo ""
echo "2. Frontend setup:"
echo "   cd frontend"
echo "   npm install"
echo "   npm run dev"
echo ""
echo "🌐 Access your application:"
echo "   Frontend: http://localhost:5173"
echo "   Backend API: http://localhost:8000"
echo "   API Docs: http://localhost:8000/docs"
echo ""
echo "💳 Payment Features:"
echo "   - Subscription management"
echo "   - Stripe checkout integration"
echo "   - Payment method management"
echo "   - Billing dashboard"
echo "   - Webhook handling" 