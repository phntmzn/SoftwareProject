from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy.orm import Session
from typing import List
from app.core.database import get_db
from app.models.user import User
from app.schemas.user import CreateCheckoutSession, CheckoutSession, SubscriptionStatus, SubscriptionPlan
from app.api.routes.auth import get_current_user
from app.services.stripe_service import StripeService

router = APIRouter()

@router.get("/plans", response_model=List[SubscriptionPlan])
def get_available_plans():
    """Get available subscription plans"""
    try:
        plans = StripeService.get_available_plans()
        return plans
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/create-checkout-session", response_model=CheckoutSession)
def create_checkout_session(
    checkout_data: CreateCheckoutSession,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Create a Stripe checkout session for subscription"""
    try:
        # Create Stripe customer if not exists
        if not current_user.stripe_customer_id:
            customer_id = StripeService.create_customer(current_user, current_user.email)
            current_user.stripe_customer_id = customer_id
            db.commit()
            db.refresh(current_user)
        
        # Create checkout session
        session_data = StripeService.create_checkout_session(
            customer_id=current_user.stripe_customer_id,
            price_id=checkout_data.price_id,
            success_url=checkout_data.success_url,
            cancel_url=checkout_data.cancel_url
        )
        
        return CheckoutSession(**session_data)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/subscription", response_model=SubscriptionStatus)
def get_subscription_status(current_user: User = Depends(get_current_user)):
    """Get current user's subscription status"""
    if not current_user.stripe_subscription_id:
        return SubscriptionStatus(
            status="inactive",
            plan="free",
            current_period_end=None,
            cancel_at_period_end=False
        )
    
    try:
        subscription_data = StripeService.get_subscription(current_user.stripe_subscription_id)
        return SubscriptionStatus(
            status=subscription_data.get('status', 'inactive'),
            plan=current_user.subscription_plan,
            current_period_end=subscription_data.get('current_period_end'),
            cancel_at_period_end=subscription_data.get('cancel_at_period_end', False)
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/cancel-subscription")
def cancel_subscription(current_user: User = Depends(get_current_user)):
    """Cancel user's subscription"""
    if not current_user.stripe_subscription_id:
        raise HTTPException(status_code=400, detail="No active subscription found")
    
    try:
        StripeService.cancel_subscription(current_user.stripe_subscription_id)
        return {"message": "Subscription will be canceled at the end of the current period"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/reactivate-subscription")
def reactivate_subscription(current_user: User = Depends(get_current_user)):
    """Reactivate user's subscription"""
    if not current_user.stripe_subscription_id:
        raise HTTPException(status_code=400, detail="No subscription found")
    
    try:
        StripeService.reactivate_subscription(current_user.stripe_subscription_id)
        return {"message": "Subscription reactivated successfully"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/payment-methods")
def get_payment_methods(current_user: User = Depends(get_current_user)):
    """Get user's payment methods"""
    if not current_user.stripe_customer_id:
        return []
    
    try:
        payment_methods = StripeService.get_customer_payment_methods(current_user.stripe_customer_id)
        return payment_methods
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/webhook")
async def stripe_webhook(request: Request, db: Session = Depends(get_db)):
    """Handle Stripe webhook events"""
    payload = await request.body()
    sig_header = request.headers.get('stripe-signature')
    
    if not sig_header:
        raise HTTPException(status_code=400, detail="Missing stripe-signature header")
    
    try:
        event = StripeService.handle_webhook(payload, sig_header)
        
        # Handle different event types
        if event['type'] == 'checkout.session.completed':
            session = event['data']['object']
            customer_id = session['customer']
            
            # Find user by customer ID
            user = db.query(User).filter(User.stripe_customer_id == customer_id).first()
            if user:
                user.stripe_subscription_id = session['subscription']
                user.subscription_status = 'active'
                db.commit()
        
        elif event['type'] == 'customer.subscription.updated':
            subscription = event['data']['object']
            customer_id = subscription['customer']
            
            # Find user by customer ID
            user = db.query(User).filter(User.stripe_customer_id == customer_id).first()
            if user:
                subscription_data = {
                    'status': subscription['status'],
                    'current_period_end': subscription['current_period_end'],
                    'cancel_at_period_end': subscription['cancel_at_period_end']
                }
                StripeService.update_user_subscription(db, user, subscription_data)
        
        elif event['type'] == 'customer.subscription.deleted':
            subscription = event['data']['object']
            customer_id = subscription['customer']
            
            # Find user by customer ID
            user = db.query(User).filter(User.stripe_customer_id == customer_id).first()
            if user:
                user.subscription_status = 'canceled'
                user.subscription_end_date = None
                db.commit()
        
        return {"status": "success"}
        
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e)) 